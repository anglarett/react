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

import {describe, it, expect} from 'vitest';
import type React from 'react';
import type {JSX} from 'react';
import type {GoogleMapsReactTypeOptions} from './custom_elements_bridge.js';

/**
 * These tests don't actually test anything at runtime, they exist to
 * validate typings statically and verify that the custom elements bridge
 * correctly implements JSX.IntrinsicElements from the Google Maps type definitions.
 */
describe('Custom elements bridge types augmentation', () => {
  it('verifies that static mode is not applied', () => {
    type Assert<T extends true> = T;

    // 1. GoogleMapsReactTypeOptions must not have 'static'
    type IsStaticMode = 'static' extends keyof GoogleMapsReactTypeOptions
      ? true
      : false;
    const isNotStatic: Assert<IsStaticMode extends false ? true : false> = true;
    expect(isNotStatic).toBe(true);

    // 2. String representation for center must be disallowed in dynamic React mode
    type CenterType = JSX.IntrinsicElements['gmp-map']['center'];
    type CenterAcceptsString = string extends CenterType ? true : false;
    const stringCenterDisallowed: Assert<
      CenterAcceptsString extends false ? true : false
    > = true;
    expect(stringCenterDisallowed).toBe(true);

    // 3. Hyphenated HTML attributes (like map-id) must be disallowed (typed as never)
    type MapIdAttributeType = JSX.IntrinsicElements['gmp-map']['map-id'];
    const mapIdDisallowed: Assert<
      [MapIdAttributeType] extends [never | undefined] ? true : false
    > = true;
    expect(mapIdDisallowed).toBe(true);
  });

  it('types all elements from google.maps.HTMLElementTagNameMap in JSX.IntrinsicElements', () => {
    type Assert<T extends true> = T;
    type AllElementsPresent =
      keyof google.maps.HTMLElementTagNameMap extends keyof JSX.IntrinsicElements
        ? true
        : false;

    const isCovered: Assert<AllElementsPresent> = true;
    expect(isCovered).toBe(true);
  });

  it('types gmp-map-3d and related custom elements', () => {
    const map3dProps: JSX.IntrinsicElements['gmp-map-3d'] = {
      center: {lat: 37.422, lng: -122.084, altitude: 100},
      range: 1000,
      heading: 45,
      tilt: 60,
      roll: 0,
      defaultUIHidden: true,
    };
    expect(map3dProps.range).toBe(1000);

    const marker3dProps: JSX.IntrinsicElements['gmp-marker-3d'] = {
      position: {lat: 37.422, lng: -122.084, altitude: 50},
      altitudeMode: 'RELATIVE_TO_GROUND',
    };
    expect(marker3dProps.altitudeMode).toBe('RELATIVE_TO_GROUND');

    const polygon3dProps: JSX.IntrinsicElements['gmp-polygon-3d'] = {
      outerCoordinates: [
        {lat: 37.422, lng: -122.084, altitude: 100},
        {lat: 37.423, lng: -122.085, altitude: 100},
        {lat: 37.421, lng: -122.086, altitude: 100},
      ],
      altitudeMode: 'ABSOLUTE',
      strokeColor: '#FF0000',
      strokeWidth: 2,
    };
    expect(polygon3dProps.strokeColor).toBe('#FF0000');

    const polyline3dProps: JSX.IntrinsicElements['gmp-polyline-3d'] = {
      coordinates: [
        {lat: 37.422, lng: -122.084, altitude: 0},
        {lat: 37.423, lng: -122.085, altitude: 0},
      ],
      altitudeMode: 'CLAMP_TO_GROUND',
      strokeColor: '#0000FF',
      strokeWidth: 3,
    };
    expect(polyline3dProps.strokeWidth).toBe(3);
  });

  it('types Google Maps CSSProperties augmentation', () => {
    const style: React.CSSProperties = {
      '--gmp-star-rating-color': 'gold',
      '--gmp-mat-color-primary': '#4285F4',
      '--gmp-mat-color-surface': '#FFFFFF',
      '--gmp-popover-max-width': '300px',
    };
    expect(style['--gmp-star-rating-color']).toBe('gold');
  });
});
