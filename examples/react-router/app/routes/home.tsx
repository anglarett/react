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

import React from 'react';
import {LocationsMap} from '../components/LocationsMap';

// Note: For simple use cases, MapsLibraryLoader inside LocationsMap handles SSR protection
// by returning its fallback UI on the server.
//
// If you need to guard top-level browser API calls (e.g., window, localStorage) during render
// or prevent hydration mismatches from client-only state, wrap your map with ClientOnly:
//
// import {ClientOnly} from '../components/ClientOnly';
// import {MapPlaceholder} from '../components/MapPlaceholder';
// <ClientOnly fallback={<MapPlaceholder />}>
//   <LocationsMap />
// </ClientOnly>

export default function Home() {
  return (
    <main>
      <h1>React Router + Google Maps Web Components</h1>

      <LocationsMap />
    </main>
  );
}
