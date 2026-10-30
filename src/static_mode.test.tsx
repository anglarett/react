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
import type {JSX} from 'react';
import type {} from './static.js';

/**
 * These test don't actually test anything at runtime, they really just exist to
 * validate typings statically.
 */
describe('Static types augmentation', () => {
  it('types gmp-map with string attributes in static mode', () => {
    const mapProps: JSX.IntrinsicElements['gmp-map'] = {
      center: '37.422,-122.084',
      zoom: '10',
      'map-id': 'DEMO_MAP_ID',
    };
    expect(mapProps.center).toBe('37.422,-122.084');
  });

  it('types gmp-advanced-marker with string position in static mode', () => {
    const markerProps: JSX.IntrinsicElements['gmp-advanced-marker'] = {
      position: '37.422,-122.084',
      title: 'Marker',
    };
    expect(markerProps.position).toBe('37.422,-122.084');
  });
});
