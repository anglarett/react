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
import {MapsSetup, MapsLibraryLoader} from '@googlemaps/react';

const API_KEY = import.meta.env.GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY';

function App() {
  return (
    <>
      {/* Include once in the application root: */}
      <MapsSetup options={{key: API_KEY}} />
      <header>
        <h1>Minimal Map Example</h1>
      </header>
      <main>
        {/* Wrap any use of gmp-* custom elements with <MapsLibraryLoader>: */}
        <MapsLibraryLoader
          libraries={['maps3d']}
          fallback={<div className={'loading-message'}>Loading Map...</div>}
        >
          <gmp-map-3d
            mode={'SATELLITE'}
            center={{lat: 37.422, lng: -122.084}}
            range={5000}
            tilt={45}
          />
        </MapsLibraryLoader>
      </main>
    </>
  );
}

export default App;
