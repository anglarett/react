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

import LocationsMap from './components/LocationsMap';

// Note: For simple use cases, MapsLibraryLoader inside LocationsMap handles SSR
// protection by returning its fallback UI on the server.
//
// If you need code-splitting, guard top-level browser API calls (e.g., window, localStorage),
// or use non-SSR-safe 3rd-party packages, you can dynamically import the
// component with `ssr: false`:
//
// import dynamic from 'next/dynamic';
// import { MapPlaceholder } from './components/MapPlaceholder';
// const LocationsMap = dynamic(() => import('./components/LocationsMap'), {
//   ssr: false,
//   loading: MapPlaceholder,
// });

export default function Page() {
  return (
    <main>
      <h1>Next.js + Google Maps Web Components</h1>

      <LocationsMap />
    </main>
  );
}
