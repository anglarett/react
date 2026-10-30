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

/// <reference types="@types/google.maps" />
import {ReactNode, Suspense} from 'react';
import {useMapsLibraries, type LibraryName} from '../hooks/use_maps_library';
import {useIsServer} from '../utils/use_is_server';

export interface MapsLibraryLoaderProps {
  /** The libraries to load. */
  libraries: LibraryName[];
  /** The fallback UI to show while loading. */
  fallback?: ReactNode;
  /** The children to render once libraries are loaded. */
  children: ReactNode;
}

/**
 * Internal component that triggers the library loading.
 */
function LibraryResolver({
  libraries,
  children,
}: {
  libraries: LibraryName[];
  children: ReactNode;
}) {
  useMapsLibraries(libraries);

  return children;
}

/**
 * MapsLibraryLoader uses a Suspense boundary and the `use` hook to ensure
 * Google Maps libraries are loaded before its children are rendered.
 * A suspense fallback UI is rendered during the loading process and when
 * rendering on the server.
 */
export function MapsLibraryLoader({
  libraries,
  fallback,
  children,
}: MapsLibraryLoaderProps) {
  if (libraries.length === 0) {
    throw new Error(
      '[@googlemaps/react] MapsLibraryLoader requires at least one library.',
    );
  }

  const isServer = useIsServer();

  if (isServer) {
    return fallback;
  }

  return (
    <Suspense fallback={fallback}>
      <LibraryResolver libraries={libraries}>{children}</LibraryResolver>
    </Suspense>
  );
}
