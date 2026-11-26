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

import {type APIOptions} from '@googlemaps/js-api-loader';
import {useMemo} from 'react';
import {initializeGoogleMapsLoader} from '../utils/initialize_google_maps_loader';

export interface MapsSetupProps {
  options: APIOptions;
}

/**
 * The MapsSetup component initializes the Google Maps JavaScript API loader.
 *
 * This component should be placed high in the component tree (e.g., in the root layout).
 * This will only set up the API loader and store the options, so it is perfectly
 * safe to render very early (actually loading the API happens when the
 * `MapsLibraryLoader` component is rendered).
 *
 * By default, `options.solutionChannel` is set to `'gmp_npm_react_v1.0.0'` to help
 * Google understand usage of this library. Pass `solutionChannel: ''` in `options`
 * to opt out.
 */
export function MapsSetup({options}: MapsSetupProps) {
  useMemo(() => {
    initializeGoogleMapsLoader(options);
  }, []);

  return null;
}
