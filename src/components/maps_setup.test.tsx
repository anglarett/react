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

import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {render} from '@testing-library/react';
import {setOptions, importLibrary} from '@googlemaps/js-api-loader';

vi.mock('@googlemaps/js-api-loader', () => ({
  setOptions: vi.fn(),
  importLibrary: vi.fn(),
}));

describe('<MapsSetup />', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('initializes the loader with provided options and default solutionChannel on mount', async () => {
    const {MapsSetup} = await import('./maps_setup');
    const options = {key: 'MY_API_KEY', v: 'weekly'};

    const {container} = render(<MapsSetup options={options} />);

    expect(setOptions).toHaveBeenCalledTimes(1);
    expect(setOptions).toHaveBeenCalledWith({
      key: 'MY_API_KEY',
      v: 'weekly',
      solutionChannel: 'gmp_npm_react_v1.0.0',
    });
    expect(container.firstChild).toBeNull();
  });

  it('allows overriding solutionChannel', async () => {
    const {MapsSetup} = await import('./maps_setup');

    render(
      <MapsSetup
        options={{key: 'MY_API_KEY', solutionChannel: 'CUSTOM_CHANNEL'}}
      />,
    );

    expect(setOptions).toHaveBeenCalledTimes(1);
    expect(setOptions).toHaveBeenCalledWith({
      key: 'MY_API_KEY',
      solutionChannel: 'CUSTOM_CHANNEL',
    });
  });

  it('allows opting out of solutionChannel with an empty string', async () => {
    const {MapsSetup} = await import('./maps_setup');

    render(<MapsSetup options={{key: 'MY_API_KEY', solutionChannel: ''}} />);

    expect(setOptions).toHaveBeenCalledTimes(1);
    const passedOptions = vi.mocked(setOptions).mock.calls[0][0];
    expect(passedOptions).toEqual({key: 'MY_API_KEY'});
    expect('solutionChannel' in passedOptions).toBe(false);
  });

  it('does not re-initialize on re-render with new options', async () => {
    const {MapsSetup} = await import('./maps_setup');

    const {rerender} = render(<MapsSetup options={{key: 'KEY_1'}} />);
    rerender(<MapsSetup options={{key: 'KEY_2'}} />);

    expect(setOptions).toHaveBeenCalledTimes(1);
    expect(setOptions).toHaveBeenCalledWith({
      key: 'KEY_1',
      solutionChannel: 'gmp_npm_react_v1.0.0',
    });
  });

  it('does not call importLibrary', async () => {
    const {MapsSetup} = await import('./maps_setup');

    render(<MapsSetup options={{key: 'MY_API_KEY'}} />);

    expect(importLibrary).not.toHaveBeenCalled();
  });
});
