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
import {setOptions} from '@googlemaps/js-api-loader';

vi.mock('@googlemaps/js-api-loader', () => ({
  setOptions: vi.fn(),
}));

describe('initializeGoogleMapsLoader', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calls setOptions with default solutionChannel on initial call and marks loader as initialized', async () => {
    const {
      initializeGoogleMapsLoader,
      ensureInitialized,
      DEFAULT_SOLUTION_CHANNEL,
    } = await import('./initialize_google_maps_loader');
    const options = {key: 'TEST_API_KEY'};

    initializeGoogleMapsLoader(options);

    expect(DEFAULT_SOLUTION_CHANNEL).toBe('gmp_npm_react_v1.0.0');
    expect(setOptions).toHaveBeenCalledTimes(1);
    expect(setOptions).toHaveBeenCalledWith({
      key: 'TEST_API_KEY',
      solutionChannel: 'gmp_npm_react_v1.0.0',
    });
    // Does not mutate caller's options object
    expect(options).toEqual({key: 'TEST_API_KEY'});

    // Should not throw since it is initialized now
    expect(() => ensureInitialized()).not.toThrow();
  });

  it('uses default solutionChannel when solutionChannel is explicitly undefined', async () => {
    const {initializeGoogleMapsLoader} =
      await import('./initialize_google_maps_loader');

    initializeGoogleMapsLoader({
      key: 'TEST_API_KEY',
      solutionChannel: undefined,
    });

    expect(setOptions).toHaveBeenCalledTimes(1);
    expect(setOptions).toHaveBeenCalledWith({
      key: 'TEST_API_KEY',
      solutionChannel: 'gmp_npm_react_v1.0.0',
    });
  });

  it('preserves a custom solutionChannel when provided', async () => {
    const {initializeGoogleMapsLoader} =
      await import('./initialize_google_maps_loader');

    initializeGoogleMapsLoader({
      key: 'TEST_API_KEY',
      solutionChannel: 'CUSTOM_SOLUTION_CHANNEL',
    });

    expect(setOptions).toHaveBeenCalledTimes(1);
    expect(setOptions).toHaveBeenCalledWith({
      key: 'TEST_API_KEY',
      solutionChannel: 'CUSTOM_SOLUTION_CHANNEL',
    });
  });

  it('omits solutionChannel when set to an empty string to opt out', async () => {
    const {initializeGoogleMapsLoader} =
      await import('./initialize_google_maps_loader');

    initializeGoogleMapsLoader({key: 'TEST_API_KEY', solutionChannel: ''});

    expect(setOptions).toHaveBeenCalledTimes(1);
    const passedOptions = vi.mocked(setOptions).mock.calls[0][0];
    expect(passedOptions).toEqual({key: 'TEST_API_KEY'});
    expect('solutionChannel' in passedOptions).toBe(false);
  });

  it('only initializes once (idempotent)', async () => {
    const {initializeGoogleMapsLoader} =
      await import('./initialize_google_maps_loader');

    initializeGoogleMapsLoader({key: 'KEY_1'});
    initializeGoogleMapsLoader({key: 'KEY_2'});

    expect(setOptions).toHaveBeenCalledTimes(1);
    expect(setOptions).toHaveBeenCalledWith({
      key: 'KEY_1',
      solutionChannel: 'gmp_npm_react_v1.0.0',
    });
  });

  it('throws an error if ensureInitialized is called before initialization', async () => {
    const {ensureInitialized} = await import('./initialize_google_maps_loader');

    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    expect(() => ensureInitialized()).toThrowErrorMatchingSnapshot();
    expect(consoleError.mock.calls).toMatchSnapshot();
  });

  it('does not throw or call setOptions on server (window undefined)', async () => {
    const originalWindow = globalThis.window;
    // Simulate node server environment without window
    // @ts-expect-error mutating window for test
    delete globalThis.window;

    try {
      const {initializeGoogleMapsLoader, ensureInitialized} =
        await import('./initialize_google_maps_loader');

      expect(() => initializeGoogleMapsLoader({key: 'KEY'})).not.toThrow();
      expect(setOptions).not.toHaveBeenCalled();

      expect(() => ensureInitialized()).not.toThrow();
    } finally {
      globalThis.window = originalWindow;
    }
  });
});
