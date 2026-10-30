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

/* eslint-disable @typescript-eslint/no-namespace */

import 'react';
import type {DetailedHTMLProps, HTMLAttributes} from 'react';

// Build JSX intrinsic types for Google Maps custom elements (<gmp-*>).
//
// Since the *Element types are precisely defined with different types for
// getters and setters, we can't use these properties for type information,
// since TypeScript only returns the narrower getter type
// (https://github.com/microsoft/TypeScript/issues/61341).
//
// Instead, we use *ElementOptions as the writable prop surface for each element.

type GoogleMapsIntrinsicElements = ReactIntrinsicElementBridgeMap<
  google.maps.HTMLElementTagNameMap,
  google.maps.HTMLElementEventMapTagNameMap,
  google.maps.HTMLElementOptionsTagNameMap
>;

// Register the types for the custom elements and custom css-properties
// (React 19 resolves JSX types through the `react` module).
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements extends GoogleMapsIntrinsicElements {}
  }

  interface CSSProperties extends google.maps.CSSProperties {}
}

// when static mode is enabled (by importing @googlemaps/react/static), this
// interface will contain the `static` property used in
// ReactIntrinsicElementBridge.
export interface GoogleMapsReactTypeOptions {}

/**
 * Maps a single custom element to its JSX intrinsic type.
 *
 * The intrinsic types are defined differently based on whether static mode is
 * enabled or not.
 *
 * Normally (static mode disabled), the intrinsic type is defined as a
 * combination of the corresponding ElementOptions, EventMap, and ReactProps.
 * The use of hyphenated props is prevented.
 *
 * For static mode (used when doing static-site generation, i.e. generating
 * plain HTML with gmp-* custom elements), the type is changed to prevent
 * typescript errors for the HTML-Attribute versions of the properties and
 * allowing all hyphenated props.
 */
export type ReactIntrinsicElementBridge<ElementOptions, EventMap, ReactProps> =
  ('static' extends keyof GoogleMapsReactTypeOptions
    ? StaticElementAttributePropMapping<ElementOptions>
    : ReactEventHandlerProps<EventMap> &
        Omit<ElementOptions, keyof ReactProps> &
        DisallowedAttributeProps<ElementOptions>) &
    // Let React's DOM typings win when names overlap.
    ReactProps;

/**
 * Maps all custom elements from the TagNameMap to their JSX intrinsic types.
 */
export type ReactIntrinsicElementBridgeMap<
  TagNameMap,
  EventMapByTagName extends Record<keyof TagNameMap, unknown>,
  OptionsMapByTagName extends Record<keyof TagNameMap, unknown>,
> = {
  // Build one intrinsic element props type per custom-element tag.
  [K in keyof TagNameMap]: ReactIntrinsicElementBridge<
    OptionsMapByTagName[K],
    EventMapByTagName[K],
    // Merge with standard React DOM props for the concrete element type.
    DetailedHTMLProps<HTMLAttributes<TagNameMap[K]>, TagNameMap[K]>
  >;
};

// -----------------------------------------------------------------------------
// Helper Types & Mappings
// -----------------------------------------------------------------------------
/**
 * Maps the DOM event names to the React event handler props (`ongmp-click`, ...).
 */
type ReactEventHandlerProps<EventMap> = {
  [K in keyof EventMap as `on${string & K}`]?: (event: EventMap[K]) => void;
};

/**
 * Defines the JSX types when gmp-* components are used in a static context.
 * Note: this is currently just to prevent typescript-errors when gmp-* custom
 * elements are used in a pure html context, it's not suppossed to properly
 * validate the types.
 */
type StaticElementAttributePropMapping<ElementOptions> = {
  [K in keyof ElementOptions]?: string | number | boolean;
} & {
  [attribute: `${string}-${string}`]: string | number | boolean | undefined;
};

/**
 * Disallows kebab-case (dashed) versions of camelCase element option properties.
 *
 * By default, TypeScript's JSX type checker bypasses excess property checks
 * for any hyphenated attribute on intrinsic JSX elements unless an explicit
 * index signature is present. In React, custom elements expect
 * camelCase JS properties (e.g. `mapId`, `travelMode`) rather than HTML
 * attributes (`map-id`, `travel-mode`).
 *
 * To prevent silent developer errors when passing HTML attribute names by
 * accident, this type maps each camelCase option key to its corresponding
 * attribute name and assigns it a type of `never`.
 */
type DisallowedAttributeProps<ElementOptions> = {
  [
    K in keyof ElementOptions as HyphenatedAttributeName<
      string & K
    > extends `${string}-${string}`
      ? HyphenatedAttributeName<string & K>
      : never
  ]?: never;
};

type HyphenatedAttributeName<S extends string> = HyphenatedNameHelper<
  NormalizeAcronyms<S>
>;

type HyphenatedNameHelper<S extends string> = S extends `${infer T}${infer U}`
  ? U extends Uncapitalize<U>
    ? `${Lowercase<T>}${HyphenatedNameHelper<U>}`
    : `${Lowercase<T>}-${HyphenatedNameHelper<Uncapitalize<U>>}`
  : S;

type NormalizeAcronyms<S extends string> =
  S extends `${infer Head}UI${infer Tail}` ? `${Head}Ui${Tail}` : S;
