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

/// <reference types="google.maps" />

import type {} from '@googlemaps/react';

// when static mode is enabled (by importing this file), the
// `static` property declared here will trigger different types to be registered
// in JSX.IntrinsicElements in ReactIntrinsicElementBridge
// (see ./types/custom_elements_bridge.ts).

declare module '@googlemaps/react' {
  interface GoogleMapsReactTypeOptions {
    static: true;
  }
}

export {};
