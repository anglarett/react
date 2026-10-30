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
import {renderHook} from '@testing-library/react';
import {renderToString} from 'react-dom/server';
import {useIsServer} from './use_is_server';

describe('useIsServer', () => {
  it('returns false when hydrated on client', () => {
    const {result} = renderHook(() => useIsServer());
    expect(result.current).toBe(false);
  });

  it('returns true during server rendering', () => {
    let serverValue: boolean | undefined;

    function TestComponent() {
      serverValue = useIsServer();
      return null;
    }

    renderToString(<TestComponent />);
    expect(serverValue).toBe(true);
  });
});
