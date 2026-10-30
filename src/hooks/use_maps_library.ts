'use client';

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

import {use} from 'react';
import {importLibrary} from '@googlemaps/js-api-loader';
import {ensureInitialized} from '../utils/initialize_google_maps_loader';

/**
 * Supported library names for the Google Maps JavaScript API.
 */
export type LibraryName = keyof google.maps.ImportLibraryMap;

/**
 * Helper to get the library type for a given library name.
 */
export type LibraryType<K extends LibraryName = LibraryName> =
  K extends keyof google.maps.ImportLibraryMap
    ? google.maps.ImportLibraryMap[K]
    : unknown;

/**
 * Maps an array of library names to a tuple of their resolved types, preserving order.
 */
export type LibraryTuple<K extends LibraryName[]> = {
  [I in keyof K]: LibraryType<K[I]>;
};

// The promises returned from google.maps.importLibrary are cached here to make
// sure React will always see the exact same promise instance to avoid
// unnecessary re-renders. The core API loader might not guarantee this level
// of stability.
//
// We have to cache the exact return values for loading single and multiple
// libraries seperately to guarantee stabilty for the `use` hook. This is why
// there are two separate caches here.
const libraryCache = new Map<LibraryName, Promise<LibraryType>>();
const librariesCache = new Map<string, Promise<LibraryType[]>>();

/**
 * Hook to import a single Google Maps library using React Suspense.
 *
 * @param name The name of the library to import (e.g., 'maps3d', 'places').
 * @returns The imported library instance.
 */
export function useMapsLibrary<K extends LibraryName>(name: K): LibraryType<K> {
  if (typeof window === 'undefined') {
    throw new Error(
      `[@googlemaps/react] useMapsLibrary("${name}") was invoked on the server. ` +
        'Ensure this component is wrapped in <MapsLibraryLoader /> or rendered within a client-only boundary.',
    );
  }

  return use(getCachedLibraryPromise(name));
}

/**
 * Hook to import multiple Google Maps libraries using React Suspense.
 *
 * @param names Array of library names to import.
 * @returns Array of imported library instances.
 */
export function useMapsLibraries<K extends LibraryName[]>(
  names: [...K],
): LibraryTuple<K> {
  if (names.length === 0) {
    throw new Error(
      '[@googlemaps/react] useMapsLibraries requires at least one library.',
    );
  }

  if (typeof window === 'undefined') {
    throw new Error(
      `[@googlemaps/react] useMapsLibraries("${names.join('", "')}") was invoked on the server. ` +
        'Ensure this component is wrapped in <MapsLibraryLoader /> or rendered within a client-only boundary.',
    );
  }

  // Caching of the Promise.all result is needed to avoid re-renders due
  // to different Promise instances. The caching is order-dependent, but that
  // is acceptable since cache-entries are very small (a promise with an array
  // of references as resolved value) and limited by the number of call sites,
  // which shouldn't be that many.
  const key = names.join('|');
  let promise = librariesCache.get(key);

  if (!promise) {
    const libraryPromises = names.map(getCachedLibraryPromise);

    promise = Promise.all(libraryPromises).catch(error => {
      // Clear the aggregate cache on error so a retry can be attempted.
      librariesCache.delete(key);
      throw error;
    });

    librariesCache.set(key, promise);
  }

  return use(promise) as LibraryTuple<K>;
}

/**
 * Internal helper to get a cached library promise, loading it if it's not already in the cache.
 *
 * @param name The name of the library to load
 */
function getCachedLibraryPromise<K extends LibraryName>(
  name: K,
): Promise<LibraryType<K>> {
  const cached = libraryCache.get(name);
  if (cached) {
    return cached as Promise<LibraryType<K>>;
  }

  ensureInitialized();
  const promise = importLibrary(name).catch(error => {
    // Clear cache on error so a retry can be attempted
    libraryCache.delete(name);
    throw error;
  }) as Promise<LibraryType<K>>;
  libraryCache.set(name, promise);

  return promise;
}
