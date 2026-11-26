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

import {setOptions} from '@googlemaps/js-api-loader';
import type {APIOptions} from '@googlemaps/js-api-loader';
import {logDevError} from './dev_utils';

export const DEFAULT_SOLUTION_CHANNEL = 'gmp_npm_react_v1.0.0';

let initialized = false;

/**
 * Initializes the global Google Maps options when in a browser environment.
 * This should be called once by the MapsSetup component.
 *
 * Sets a default `solutionChannel` unless explicitly overridden or opted out
 * by passing `solutionChannel: ''`.
 */
export function initializeGoogleMapsLoader(options: APIOptions): void {
  if (initialized || typeof window === 'undefined') return;

  const {solutionChannel, ...rest} = options;
  const loaderOptions: APIOptions = {...rest};

  if (solutionChannel === undefined) {
    loaderOptions.solutionChannel = DEFAULT_SOLUTION_CHANNEL;
  } else if (solutionChannel !== '') {
    loaderOptions.solutionChannel = solutionChannel;
  }

  setOptions(loaderOptions);
  initialized = true;
}

/**
 * Ensures the loader has been initialized, if in a browser environment.
 * Throws if initializeLoader hasn't been called yet.
 */
export function ensureInitialized(): void {
  if (initialized || typeof window === 'undefined') return;

  const message =
    'Google Maps loader not initialized. Please include <MapsSetup /> in your component tree.';
  logDevError(message);

  throw new Error(message);
}
