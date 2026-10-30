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
import {render, screen, act} from '@testing-library/react';
import {renderToString} from 'react-dom/server';
import {importLibrary} from '@googlemaps/js-api-loader';

vi.mock('@googlemaps/js-api-loader', () => ({
  setOptions: vi.fn(),
  importLibrary: vi.fn(),
}));

describe('<MapsLibraryLoader />', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders fallback during server rendering', async () => {
    const {MapsLibraryLoader} = await import('./maps_library_loader');

    const html = renderToString(
      <MapsLibraryLoader
        libraries={['maps']}
        fallback={<div>Loading SSR...</div>}
      >
        <div>Loaded Content</div>
      </MapsLibraryLoader>,
    );

    expect(html).toContain('Loading SSR...');
    expect(html).not.toContain('Loaded Content');
    expect(importLibrary).not.toHaveBeenCalled();
  });

  it('throws when rendered without any libraries', async () => {
    const {MapsLibraryLoader} = await import('./maps_library_loader');

    expect(() =>
      render(
        <MapsLibraryLoader libraries={[]}>
          <div>Loaded Content</div>
        </MapsLibraryLoader>,
      ),
    ).toThrowErrorMatchingSnapshot();
  });

  it('throws error when rendered without prior MapsSetup', async () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const {MapsLibraryLoader} = await import('./maps_library_loader');

    expect(() =>
      render(
        <MapsLibraryLoader libraries={['maps']}>
          <div>Loaded Content</div>
        </MapsLibraryLoader>,
      ),
    ).toThrowErrorMatchingSnapshot();

    expect(consoleError.mock.calls).toMatchSnapshot();
  });

  it('loads specified libraries and renders children when resolved', async () => {
    const {initializeGoogleMapsLoader} =
      await import('../utils/initialize_google_maps_loader');
    const {MapsLibraryLoader} = await import('./maps_library_loader');

    initializeGoogleMapsLoader({key: 'API_KEY'});

    const mapsPromise = Promise.resolve({Map: vi.fn()});
    const placesPromise = Promise.resolve({Place: vi.fn()});

    vi.mocked(importLibrary).mockImplementation(async name => {
      if (name === 'maps') return mapsPromise as never;
      if (name === 'places') return placesPromise as never;
      throw new Error(`Unknown library ${name}`);
    });

    await act(async () => {
      render(
        <MapsLibraryLoader
          libraries={['maps', 'places']}
          fallback={<div>Loading Fallback</div>}
        >
          <div data-testid="child">Loaded Child Content</div>
        </MapsLibraryLoader>,
      );
      await mapsPromise;
      await placesPromise;
    });

    const child = screen.getByTestId('child');
    expect(child.textContent).toBe('Loaded Child Content');

    expect(importLibrary).toHaveBeenCalledWith('maps');
    expect(importLibrary).toHaveBeenCalledWith('places');
  });
});
