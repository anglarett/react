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

/**
 * Development mode check - bundlers will replace process.env.NODE_ENV at build time.
 */
declare const process: {env: {NODE_ENV?: string}};
export const __DEV__ =
  typeof process !== 'undefined' && process.env.NODE_ENV !== 'production';

/**
 * Logs a warning message in development mode only.
 * In production, this function and its calls should be tree-shaken if the bundler
 * is configured to dead-code eliminate based on __DEV__.
 */
export function logDevWarning(message: string): void {
  if (__DEV__) {
    console.warn(`[@googlemaps/react] ${message}`);
  }
}

/**
 * Logs an error message in development mode only.
 * In production, this function and its calls should be tree-shaken.
 */
export function logDevError(message: string): void {
  if (__DEV__) {
    console.error(`[@googlemaps/react] ${message}`);
  }
}
