/*
 * Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {renderHook, render, act, waitFor, screen} from '@testing-library/react';
import React, {Suspense, Component, type ReactNode} from 'react';
import {importLibrary} from '@googlemaps/js-api-loader';
import {
  useMapsLibrary,
  useMapsLibraries,
  LibraryName,
} from './use_maps_library';
import {initializeGoogleMapsLoader} from '../utils/initialize_google_maps_loader';

vi.mock('@googlemaps/js-api-loader', () => ({
  setOptions: vi.fn(),
  importLibrary: vi.fn(),
}));

class TestErrorBoundary extends Component<
  {children: ReactNode},
  {error: Error | null}
> {
  override state: {error: Error | null} = {error: null};

  static getDerivedStateFromError(error: Error) {
    return {error};
  }

  override render() {
    if (this.state.error) {
      return <div>Error: {this.state.error.message}</div>;
    }

    return this.props.children;
  }
}

function SuspenseWrapper({children}: {children: ReactNode}) {
  return <Suspense fallback={<div>Loading...</div>}>{children}</Suspense>;
}

describe('useMapsLibrary & useMapsLibraries', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('throws error when invoked in a server environment (window undefined)', async () => {
    const originalWindow = globalThis.window;
    // @ts-expect-error mutating window for test
    delete globalThis.window;

    try {
      expect(() => {
        useMapsLibrary('maps');
      }).toThrowErrorMatchingSnapshot();
    } finally {
      globalThis.window = originalWindow;
    }
  });

  it('throws an error when useMapsLibraries is invoked on the server', () => {
    const originalWindow = globalThis.window;
    // @ts-expect-error mutating window for test
    delete globalThis.window;

    try {
      expect(() => {
        useMapsLibraries(['maps', 'places']);
      }).toThrowErrorMatchingSnapshot();
    } finally {
      globalThis.window = originalWindow;
    }
  });

  it('throws error when invoked without initializing MapsSetup', () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    function UninitComponent() {
      useMapsLibrary('maps');

      return null;
    }

    expect(() => {
      render(
        <Suspense fallback={<div>Loading...</div>}>
          <UninitComponent />
        </Suspense>,
      );
    }).toThrowErrorMatchingSnapshot();
    expect(consoleError.mock.calls).toMatchSnapshot();
  });

  it('throws an error when useMapsLibraries is invoked without initialization', () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    function UninitComponent() {
      useMapsLibraries(['routes']);

      return null;
    }

    expect(() => {
      render(
        <SuspenseWrapper>
          <UninitComponent />
        </SuspenseWrapper>,
      );
    }).toThrowErrorMatchingSnapshot();
    expect(consoleError.mock.calls).toMatchSnapshot();
  });

  it('throws when invoked without any libraries', () => {
    expect(() =>
      renderHook(() => useMapsLibraries([]), {
        wrapper: SuspenseWrapper,
      }),
    ).toThrowErrorMatchingSnapshot();

    expect(importLibrary).not.toHaveBeenCalled();
  });

  it('calls importLibrary and resolves library instance via Suspense', async () => {
    initializeGoogleMapsLoader({key: 'API_KEY'});

    const mockMapsLibrary = {Map: vi.fn()};
    const promise = Promise.resolve(mockMapsLibrary);
    vi.mocked(importLibrary).mockReturnValue(promise as never);

    let hookResult: {current: unknown} = {current: null};

    await act(async () => {
      const {result} = renderHook(() => useMapsLibrary('maps'), {
        wrapper: ({children}) => (
          <Suspense fallback={<div>Loading...</div>}>{children}</Suspense>
        ),
      });
      hookResult = result;

      await promise;
    });

    expect(importLibrary).toHaveBeenCalledWith('maps');
    expect(hookResult.current).toBe(mockMapsLibrary);
  });

  it('caches promises by library name for stability', async () => {
    initializeGoogleMapsLoader({key: 'API_KEY'});

    const mockPlacesLibrary = {Place: vi.fn()};
    const promise = Promise.resolve(mockPlacesLibrary);
    vi.mocked(importLibrary).mockReturnValue(promise as never);

    await act(async () => {
      renderHook(() => useMapsLibrary('places'), {
        wrapper: ({children}) => (
          <Suspense fallback={<div>Loading...</div>}>{children}</Suspense>
        ),
      });

      await promise;
    });

    await act(async () => {
      renderHook(() => useMapsLibrary('places'), {
        wrapper: ({children}) => (
          <Suspense fallback={<div>Loading...</div>}>{children}</Suspense>
        ),
      });
    });

    expect(importLibrary).toHaveBeenCalledWith('places');
    expect(importLibrary).toHaveBeenCalledTimes(1);
  });

  it('clears cache on importLibrary rejection to allow retry', async () => {
    initializeGoogleMapsLoader({key: 'API_KEY'});

    function TestComponent({name}: {name: LibraryName}) {
      useMapsLibrary(name);

      return <div>Loaded {name}</div>;
    }

    const networkError = new Error('Network error');
    const mockRoutesLibrary = {Route: vi.fn()};

    // First call rejects with networkError, second call succeeds on retry
    vi.mocked(importLibrary)
      .mockRejectedValueOnce(networkError)
      .mockResolvedValueOnce(mockRoutesLibrary as never);

    await act(async () => {
      render(
        <TestErrorBoundary>
          <Suspense fallback={<div>Loading...</div>}>
            <TestComponent name="routes" />
          </Suspense>
        </TestErrorBoundary>,
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Loaded routes')).toBeDefined();
    });

    expect(importLibrary).toHaveBeenCalledWith('routes');
    expect(importLibrary).toHaveBeenCalledTimes(2);
  });

  it('loads multiple libraries using useMapsLibraries', async () => {
    initializeGoogleMapsLoader({key: 'API_KEY'});

    const mockGeometryLibrary = {computeDistance: vi.fn()};
    const mockDrawingLibrary = {DrawingManager: vi.fn()};

    const geometryPromise = Promise.resolve(mockGeometryLibrary);
    const drawingPromise = Promise.resolve(mockDrawingLibrary);

    vi.mocked(importLibrary).mockImplementation(async name => {
      if (name === 'geometry') return geometryPromise as never;
      if (name === 'drawing') return drawingPromise as never;

      throw new Error(`Unknown library ${name}`);
    });

    let hookResult: {current: unknown} = {current: null};

    await act(async () => {
      const {result} = renderHook(
        () => useMapsLibraries(['geometry', 'drawing']),
        {wrapper: SuspenseWrapper},
      );
      hookResult = result;

      await geometryPromise;
      await drawingPromise;
    });

    expect(hookResult.current).toEqual([
      mockGeometryLibrary,
      mockDrawingLibrary,
    ]);

    expect(importLibrary).toHaveBeenCalledWith('geometry');
    expect(importLibrary).toHaveBeenCalledWith('drawing');
  });

  it('reuses the aggregate promise for the same library list', async () => {
    initializeGoogleMapsLoader({key: 'API_KEY'});

    const libraries = {
      elevation: {ElevationService: vi.fn()},
      geocoding: {Geocoder: vi.fn()},
    };

    const elevationPromise = Promise.resolve(libraries.elevation);
    const geocodingPromise = Promise.resolve(libraries.geocoding);

    vi.mocked(importLibrary).mockImplementation(name => {
      if (name === 'elevation') return elevationPromise as never;
      if (name === 'geocoding') return geocodingPromise as never;

      throw new Error(`Unknown library ${name}`);
    });

    let firstResult: {current: unknown} = {current: null};

    await act(async () => {
      const {result} = renderHook(
        () => useMapsLibraries(['elevation', 'geocoding']),
        {wrapper: SuspenseWrapper},
      );
      firstResult = result;

      await Promise.all([elevationPromise, geocodingPromise]);
    });

    expect(firstResult.current).toEqual([
      libraries.elevation,
      libraries.geocoding,
    ]);

    const secondRender = renderHook(
      () => useMapsLibraries(['elevation', 'geocoding']),
      {wrapper: SuspenseWrapper},
    );

    expect(secondRender.result.current).toEqual(firstResult.current);
    expect(importLibrary).toHaveBeenCalledTimes(2);
  });

  it('clears the aggregate cache when a library rejects so the load can retry', async () => {
    initializeGoogleMapsLoader({key: 'API_KEY'});

    function TestLibrariesComponent({names}: {names: LibraryName[]}) {
      useMapsLibraries(names);

      return <div>Loaded {names.join(', ')}</div>;
    }

    const networkError = new Error('Network error');
    const mockMaps3dLibrary = {Map3DElement: vi.fn()};
    const mockVisualizationLibrary = {HeatmapLayer: vi.fn()};

    vi.mocked(importLibrary)
      .mockRejectedValueOnce(networkError)
      .mockResolvedValueOnce(mockVisualizationLibrary as never)
      .mockResolvedValueOnce(mockMaps3dLibrary as never);

    await act(async () => {
      render(
        <TestErrorBoundary>
          <SuspenseWrapper>
            <TestLibrariesComponent names={['maps3d', 'visualization']} />
          </SuspenseWrapper>
        </TestErrorBoundary>,
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Loaded maps3d, visualization')).toBeDefined();
    });

    expect(importLibrary).toHaveBeenCalledWith('maps3d');
    expect(importLibrary).toHaveBeenCalledWith('visualization');
    expect(importLibrary).toHaveBeenCalledTimes(3);
  });
});
