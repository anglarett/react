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
import {MapsLibraryLoader, MapsSetup} from '@googlemaps/react';
import {CustomMapPlaceholder} from './CustomMapPlaceholder';

const API_KEY = import.meta.env.GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY';

const locations = [
  {name: 'Location A', position: {lat: 37.422, lng: -122.084}},
  {name: 'Location B', position: {lat: 37.428, lng: -122.09}},
  {name: 'Location C', position: {lat: 37.416, lng: -122.078}},
];

export function LocationsMap() {
  return (
    <>
      {/* At the time of writing, v: 'beta' is needed for the roadmap mode */}
      <MapsSetup options={{key: API_KEY, v: 'beta'}} />
      <MapsLibraryLoader
        libraries={['maps3d']}
        fallback={<CustomMapPlaceholder />}
      >
        <gmp-map-3d
          center={{lat: 37.422, lng: -122.084}}
          range={5000}
          tilt={45}
        >
          {locations.map(location => (
            <gmp-marker-3d
              key={location.name}
              position={location.position}
              title={location.name}
            />
          ))}
        </gmp-map-3d>
      </MapsLibraryLoader>
    </>
  );
}
