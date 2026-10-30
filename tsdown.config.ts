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

import {defineConfig} from 'tsdown';

const LICENSE_HEADER = `/*!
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
 */`;

export default defineConfig({
  entry: ['./src/index.ts', './src/static.ts'],
  format: ['esm'],
  banner: {
    js: `${LICENSE_HEADER}\n'use client';`,
    dts: `${LICENSE_HEADER}\n/// <reference types="google.maps" />`,
  },
  dts: true,
  clean: true,
  platform: 'browser',
  deps: {
    neverBundle: ['react', 'react-dom', 'react/jsx-runtime'],
  },
  suppressWarnings: ['MODULE_LEVEL_DIRECTIVE'],
});
