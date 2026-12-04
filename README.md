[![npm](https://img.shields.io/npm/v/@googlemaps/react)][npm-package]
![Stable](https://img.shields.io/badge/stability-stable-green)
![Contributors](https://img.shields.io/github/contributors/googlemaps/react?color=green)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)][license-apache-2]
[![StackOverflow](https://img.shields.io/stackexchange/stackoverflow/t/google-maps?color=orange&label=google-maps&logo=stackoverflow)][stackoverflow-google-maps]
[![Discord](https://img.shields.io/discord/676948200904589322?color=6A7EC2&logo=discord&logoColor=ffffff)][discord-gmp]

# React Bindings for Google Maps Custom Elements

Why should adding a map to React be any harder than adding a standard HTML
element?

With the custom elements support added in React 19 and the
official [Google Maps Web Components][gmp-js-web-components-docs], you don't
need any third-party wrappers anymore. You can write `<gmp-map-3d>`,
`<gmp-marker-3d>`, or `<gmp-place-autocomplete>` directly in your TSX just
like you write a `<div>`.

All it takes is two simple things:

1. **Set your API credentials once** using `<MapsSetup />`.
2. **Wrap your map elements** in `<MapsLibraryLoader />` so Google's web
   components are loaded and registered before React touches them.

`@googlemaps/react` provides the glue: TypeScript definitions
(`JSX.IntrinsicElements`) for the custom elements with strict prop/event
validation, and a suspense-friendly loader powered
by [@googlemaps/js-api-loader][github-api-loader].

## Requirements

- [Sign up with Google Maps Platform][gmp-signup]
- A Google Maps Platform [project][gmp-project] with the **Maps JavaScript API**
  enabled
- An [API key][gmp-api-key] associated with that project
- React (only versions 19 and up are supported)

## Installation

Install the package from npm:

```sh
npm install @googlemaps/react
```

## Usage

### 1. Set Up The Loader

Add `MapsSetup` near the root of your application (such as in a root layout)
to initialize the Google Maps JavaScript API loader. Don't use manual `<script>`
tags to load the Google Maps JavaScript API.

```tsx
import type {PropsWithChildren} from 'react';
import {MapsSetup} from '@googlemaps/react';

export default function RootLayout({children}: PropsWithChildren) {
  return (
    <html lang="en">
      <body>
        <MapsSetup options={{key: 'YOUR_API_KEY'}} />
        {children}
      </body>
    </html>
  );
}
```

### 2. Wrap Web Components With the `MapsLibraryLoader` Component

Use `MapsLibraryLoader` to load the Maps JavaScript API libraries required for
the custom elements. The loader uses React Suspense to render a fallback
while the library loads and makes sure that React won't render the custom
elements before they are loaded and registered.

```tsx
import {MapsLibraryLoader} from '@googlemaps/react';

export function App() {
  return (
    <RootLayout>
      <MapsLibraryLoader
        libraries={['maps3d']}
        fallback={<div>Loading map...</div>}
      >
        <gmp-map-3d
          center={{lat: 37.422, lng: -122.084}}
          range={5000}
          tilt={45}
        />
      </MapsLibraryLoader>
    </RootLayout>
  );
}
```

### 3. Use Custom Elements Just Like Other HTML Elements

When using Google Maps custom elements in React:

- **Always use camelCase property names** (e.g. `mapId`, `center={{lat, lng}}`),
  not the HTML attribute-versions (e.g. `map-id`, `center="${lat},${lng}""`).
- **Prefix event listeners with `on`** (e.g. `ongmp-click`,
  `ongmp-steadychange`).
- **Uncontrolled mode is preferred**: Keep complex prop references stable (e.g.
  `const MAP_CENTER = {...}` or via [React Compiler][react-compiler]) to prevent map resets when parent components
  re-render.

For complete details and best practices,
see [Working with Google Maps Custom Elements](#working-with-google-maps-custom-elements)
below.

### 4. Use the AI Agent Skill

This library ships with an [Agent Skill](https://skills.sh) containing
architectural rules, element property mappings, and recipes tailored for AI
coding agents.

You can install the skill into your project directly from the GitHub repository
using the `skills` CLI:

```sh
npx skills add googlemaps/react
```

To install it globally for all your projects:

```sh
npx skills add googlemaps/react -g
```

## Working with Google Maps Custom Elements

When using Google Maps custom elements (`<gmp-map-3d>`, `<gmp-marker-3d>`,
`<gmp-place-autocomplete>`, etc.) in React, keep the following core concepts and
guidelines in mind:

### Wait for Libraries to Load Before Rendering

Google Maps web components must be registered with the browser's
`customElements` registry before they are first rendered by React.

If custom elements render _before_ the Maps JavaScript API library finishes
loading:

- React treats unknown custom elements as standard HTML elements and assigns
  props as string HTML attributes instead of setting DOM element properties.
- Complex object or array props (such as
  `center={{lat: 37.422, lng: -122.084}}`)
  will be stringified to `"[object Object]"`, which will cause an error when the
  element is upgraded later.

Therefore, always wrap `gmp-*` custom elements in `<MapsLibraryLoader>` with the
required `libraries` (e.g. `['maps3d']`), which uses React Suspense to delay
rendering children until the custom elements are registered.

### Use Property Names and JS Syntax Instead of HTML Attributes

React custom element integration assigns props directly to DOM element
properties (`element.property = value`) rather than HTML string attributes
(`element.setAttribute('name', value)`).

- **Always use camelCase property names** instead of the hyphenated HTML
  attribute names.
- **Do not use string-formatted attribute values** like
  `center="37.422,-122.084"`.

`@googlemaps/react` provides TypeScript definitions with full typings for
camelCase property types. Use of HTML attribute names is flagged as a type
error.

> [!NOTE]
> The default TypeScript definitions for JSX skip type-checking for HTML
> attributes that contain a hyphen unless they are explicitly defined. The
> typings for this library contain explicit `never` types for known
> attribute names, so typescript will report an error for those, but this
> doesn't help with unknown attribute names.

### Event Handling: Use `onxxx` Naming with Full Event Name

Google Maps custom elements emit standard DOM custom events, which typically use
hyphenated names prefixed with `gmp-` (such as `gmp-click`,
`gmp-steadychange`, `gmp-centerchanged`).

In React, custom element event listeners are attached by prefixing the full
event name with `on`, preserving the exact event name including hyphens:

- `gmp-click` &rarr; `ongmp-click`
- `gmp-steadychange` &rarr; `ongmp-steadychange`
- `gmp-centerchanged` &rarr; `ongmp-centerchanged`

### State Management: Uncontrolled Mode is Preferred

The default and recommended way to work with Google Maps custom elements in
React is **uncontrolled mode**. Once mounted, allow the Google Maps engine to
manage camera navigation, user gestures (pan, zoom, tilt, orbit), and inertial
physics natively by avoiding unnecessary updates to the custom element's
properties. Controlling camera and other parameters for the map can be done by
intentionally updating the corresponding props or using the imperative functions
exposed by the API (`flyCameraTo`, `fitBounds`, etc.).

In React (since v19), props passed to custom elements are assigned directly to
the underlying DOM properties (`element[prop] = value`). React optimizes DOM
mutations using a strict reference equality check:

- If `nextPropValue === prevPropValue`, React **skips** assigning the property.
- If `nextPropValue !== prevPropValue`, React sets
  `element[prop] = nextPropValue`.

> [!NOTE]
>
> Passing complex objects (such as `center={{lat: 37.42, lng: -122.08}}`)
> created inline in JSX produces a **new object reference on every render**
> (`{...} !== {...}`).
>
> If the parent component is then re-rendered due to a change in unrelated
> state:
>
> 1. React detects a new object reference for `center`.
> 2. React re-assigns `element.center = newCenterObject`.
> 3. The Google Maps engine treats this property-write as a command,
>    cancels any active user drag or gesture, and **snaps the camera back**
>    to the specified position.

From this it follows that you have to **use stable object references** to
prevent parent re-renders from resetting the map. Non-primitive values passed to
props should be treated as immutable values. If they are constant, define them
outside the component as module-level constants; otherwise, memoize them with
`useMemo`:

```tsx
const INITIAL_CENTER = {lat: 37.422, lng: -122.084};

export function MyMap() {
  const [count, setCount] = useState(0);
  const center = useMemo(() => INITIAL_CENTER, []);

  return (
    <div>
      <button onClick={() => setCount(c => c + 1)}>Count: {count}</button>
      {/* Re-rendering MyMap does NOT reset the map */}
      <gmp-map-3d center={center} range={5000} tilt={45} />
    </div>
  );
}
```

> [!TIP]
> **Automate memoization with React Compiler**
>
> Manually managing `useMemo`/`useCallback` hooks or remembering never to pass
> inline object literals can be fragile in growing codebases. We strongly
> recommend adopting [React Compiler][react-compiler], which automatically
> memoizes values, objects, and props at build time. With the compiler
> enabled, stable references are maintained across re-renders automatically
> without manual `useMemo` boilerplate.

### Never Use Manual `<script>` Tags in Hydrated React Apps

Do not load the Google Maps API script directly in the page `<head>`. Doing so
introduces an unpredictable race condition: if the script registers custom
elements before React finishes client hydration, the browser immediately
upgrades the elements and mutates their DOM attributes, which will cause React
hydration mismatch warnings in client-hydrated applications (Next.js, Vite,
React Router, Remix).

Never attempt to silence these warnings with `suppressHydrationWarning`.
Instead, use `<MapsSetup>` and `<MapsLibraryLoader>`, which coordinate dynamic
loading and guarantee custom elements only mount cleanly after hydration.

## Examples

The [`examples`](./examples) directory contains several complete projects using
this library:

- [`basic`](./examples/basic): A minimal example using Vite.
- [`routes`](./examples/routes): Using the Routes library to compute and display
  routes.
- [`nextjs`](./examples/nextjs): Integration with Next.js (App Router).
- [`react-router`](./examples/react-router): Integration with React Router /
  Remix.

To run an example:

1. Clone this repository.
2. Change into the example's directory: `cd examples/<example-name>`
3. Install dependencies: `npm install`
4. Add your Google Maps API key to a `.env` file (see `.env.example`). If you
   need an API key to run the examples, you can generate a free demo key
   at [https://developers.google.com/maps/demo-key][gmp-demo-key].
5. Start the development server: `npm run dev`

### Accessing Elements with Refs

Attach React `ref`s to `gmp-*` elements to access underlying API objects (such
as `mapRef.current.flyCameraTo`), pass element instances as anchors, or call
imperative component methods.

<details>
<summary>Show code</summary>

```tsx
import {useRef} from 'react';
import {MapsLibraryLoader, MapsSetup} from '@googlemaps/react';

const MAP_CENTER = {lat: 37.422, lng: -122.084};

function MapWithFlyTo() {
  const mapRef = useRef<google.maps.maps3d.Map3DElement>(null);

  const flyToGoogleplex = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    map.flyCameraTo({
      endCamera: {center: MAP_CENTER, range: 5000, tilt: 45},
      durationMillis: 2000,
    });
  }, []);

  return (
    <>
      <button type="button" onClick={flyToGoogleplex}>
        Fly to Googleplex
      </button>

      <gmp-map-3d ref={mapRef} center={MAP_CENTER} range={5000} tilt={45} />
    </>
  );
}

export function App() {
  return (
    <>
      <MapsSetup options={{key: 'YOUR_API_KEY'}} />
      <MapsLibraryLoader
        libraries={['maps3d']}
        fallback={<div>Loading map...</div>}
      >
        <MapWithFlyTo />
      </MapsLibraryLoader>
    </>
  );
}
```

</details>

### Programmatic Use with Hooks

Use `useMapsLibrary` when a component needs direct programmatic access to Maps
API classes or services (e.g. routes, geocoding, distance matrix).

<details>
<summary>Show code</summary>

```tsx
import {Suspense, useCallback} from 'react';
import {MapsSetup, useMapsLibrary} from '@googlemaps/react';

function ComputeRouteButton() {
  const {Route} = useMapsLibrary('routes');

  const calculateRoute = useCallback(async () => {
    const {routes} = await Route.computeRoutes({
      origin: {location: {lat: 37.422, lng: -122.084}},
      destination: {location: {lat: 37.331, lng: -122.03}},
      travelMode: 'DRIVING',
      fields: ['*'],
    });

    console.log('routes calculated:', routes);
  }, [Route]);

  return <button onClick={calculateRoute}>Compute route</button>;
}

export function App() {
  return (
    <>
      <MapsSetup options={{key: 'YOUR_API_KEY'}} />
      <Suspense fallback={<div>Loading routes API...</div>}>
        <ComputeRouteButton />
      </Suspense>
    </>
  );
}
```

</details>

## Further Reading

- See
  the [Maps JavaScript API web components documentation][gmp-js-web-components-docs]
  for the `gmp-*` elements used with this package.
- See the [Google Maps JavaScript API documentation][gmp-js-api-docs] for
  platform concepts, API keys, billing, and available libraries.
- See the [React custom HTML elements documentation][react-custom-elements-docs]
  for React's custom element behavior.

## API Documentation

### `<MapsSetup />` Component

Initializes the loader for the Google Maps JavaScript API. This is a simple
React wrapper for the [`setOptions`][github-api-loader-setoptions]
function from the `@googlemaps/js-api-loader` package.

It will only set up the API loader and store the options, so it is perfectly
safe to render very early (actually loading the API happens when the
`MapsLibraryLoader` component is rendered).

This component must be rendered prior to any component invoking
`useMapsLibrary` or rendering `<MapsLibraryLoader />`. It is a self-closing
sibling component that returns `null` and does not accept `children` (so it can
be placed inside a Next.js Server Component layout without making the whole
subtree a Client Component).

**Props:**

- `options: APIOptions`: Configuration options for
  [`@googlemaps/js-api-loader`][github-api-loader-setoptions] including
  `key`, `v`, `solutionChannel` and others.
  - By default, `solutionChannel` is set to `'gmp_npm_react_v1.0.0'` to help
    Google understand usage of this library. You can override it with a custom
    value or opt out at any time by passing `solutionChannel: ''`.

> [!NOTE]
>
> Since the Google Maps API can only be loaded once on any given page, only
> the values passed during the first rendering of the MapsSetup component will
> configure the loader.

### `<MapsLibraryLoader />` Component

Ensures specific Google Maps libraries are loaded before rendering its children.
Wraps loading in React Suspense and is safe for SSR environments by rendering
the `fallback` during server rendering.

Under the hood, this combines a Suspense boundary with the
`useMapsLibraries` hooks.

In an SSR environment, the `MapsLibraryLoader` component will render the
suspense fallback during server-rendering and initial hydration on the client to
avoid executing `google.maps.importLibrary` in a server environment.

> [!NOTE]
>
> `<MapsLibraryLoader>` only provides a `<Suspense>` boundary and does not catch
> loading errors. Wrap `<MapsLibraryLoader>` in a React `<ErrorBoundary>` to
> handle network or API key errors gracefully. On failure, the internal library
> promise cache is cleared automatically so resetting the error boundary retries
> loading.

**Props:**

- `libraries: LibraryName[]`: Non-empty array of library names to import. An
  empty array throws an error.
- `fallback: ReactNode`: Fallback UI rendered via Suspense while libraries load.
- `children: ReactNode`: Components or custom elements rendered once the
  libraries finish loading.

### Hooks `useMapsLibrary(name: LibraryName)` (and `useMapsLibraries(names)`)

React hooks that import one or more Google Maps JavaScript API libraries using
React Suspense and the `use()` hook. Can only be used inside a Suspense boundary
(which is provided by the `MapsLibraryLoader` component). Wrap callers in a
React `<ErrorBoundary>` to catch and retry library load failures.

Thanks to React Suspense, the `useMapsLibrary` hook is guaranteed to return the
library object, so you can safely destructure the result:

```tsx
const {Place} = useMapsLibrary('places');
```

**Parameters:**

- `name` (`LibraryName`): The library name (e.g. `'routes'`, `'places'`,
  `'geometry'`).
- `names` (`LibraryName[]`): Non-empty array of library names. An empty array
  throws an error.

**Returns:** The imported Google Maps library module instance (or tuple of
instances).

### Static Type Definitions (`@googlemaps/react/static`)

Import the type definitions in environments where custom elements are rendered
as static HTML with string attributes for static site generation.

```tsx
import type {} from '@googlemaps/react/static';
```

Alternatively, use the standard side effect import (This is supported by more
tools but emits an import of the package's empty runtime module):

```tsx
import '@googlemaps/react/static';
```

## Server-Side Rendering (SSR)

In SSR environments (Next.js App Router, React Router, Remix), the
`<MapsLibraryLoader>` component is designed to render its suspense `fallback`
during server-side rendering and initial client hydration. This prevents
`google.maps.importLibrary` from executing in a Node.js server environment and
guarantees that `<gmp-*>` custom elements are only mounted on the client once
their libraries are registered.

For environments compatible with [React Server Components][react-rsc], this
library marks its components as client components with the
[`'use client';`][react-rsc-useclient] directive, ensuring they are bundled for
client execution.

### Background: Custom Element Properties vs. HTML Attributes

Using SSR with custom elements requires caution due to how custom element
properties and React hydration interact:

1. **Attributes vs. Properties in Maps Web Components**:

- For usage in static HTML, the Maps JavaScript API supports formatted strings
  as attribute values (e.g. `center="37.422,-122.084"` and
  `map-id="DEMO_MAP_ID"`).
- Once defined, custom element instances expose JavaScript properties that
  expect rich types (e.g. objects like `center={{lat: 37.422, lng: -122.084}}`
  and camelCase properties like `mapId`). Their property setters do not accept
  formatted string attributes.

2. **React Hydration & Re-rendering Realities**:

- **The Hydration Race Condition**: If the Maps API is loaded via a `<script>`
  tag in `<head>`, the script may finish downloading and register custom
  elements before React completes client hydration. The browser immediately
  upgrades the elements and mutates their attributes (reflection, defaults,
  internal classes). When React hydrates, it detects attribute mismatches and
  logs errors. Suppressing these warnings with `suppressHydrationWarning`
  hides a timing-dependent race condition that can fail unpredictably across
  networks.
- **Re-render Failures**: Relying on the assumption that "React will not
  re-render static elements" is a false safety net. The moment any parent
  component re-renders (from navigation, state, or context updates), React 19
  reconciles the element. If static kebab-case attributes were passed, React
  will fail to invoke the proper JS property setters on the upgraded element.

### Recommended Usage in SSR Frameworks

For most SSR framework applications (Next.js, React Router, Remix),
`MapsLibraryLoader` automatically prevents custom elements from rendering on the
server by returning its `fallback` UI:

```tsx
<MapsLibraryLoader libraries={['maps3d']} fallback={<MapPlaceholder />}>
  <gmp-map-3d
    center={{lat: 37.422, lng: -122.084}}
    range={5000}
    tilt={45}
    mode="SATELLITE"
  >
    <gmp-marker-3d position={{lat: 37.422, lng: -122.084}} title="Googleplex" />
  </gmp-map-3d>
</MapsLibraryLoader>
```

#### Advanced Client Boundaries

If your component needs JS bundle code-splitting, accesses browser APIs
(`window`, `localStorage`) outside `useEffect`, or uses non-SSR-safe 3rd-party
libraries, wrap it in a client boundary:

- **Next.js (App Router)**:

  ```tsx
  import dynamic from 'next/dynamic';
  import {MapPlaceholder} from './components/MapPlaceholder';

  const ClientMap = dynamic(() => import('./components/ClientMap'), {
    ssr: false,
    loading: MapPlaceholder,
  });
  ```

  See [`examples/nextjs`](examples/nextjs) for a working example.

- **React Router / Remix**:
  ```tsx
  <ClientOnly fallback={<MapPlaceholder />}>
    <ClientMap />
  </ClientOnly>
  ```
  See [`examples/react-router`](examples/react-router) for a working example.

### Static HTML Exception

If you need to render static HTML server-side without interactive client-side
React state, you can use pure HTML custom elements with string attributes:

```html
<gmp-map-3d center="37.422,-122.084" range="5000" tilt="45"></gmp-map-3d>
```

#### TypeScript Types for Static Usage

By default, `@googlemaps/react` types custom element props using rich JS types
(such as `center={{lat: 37.422, lng: -122.084}}`). To adjust TypeScript's
`JSX.IntrinsicElements` for static HTML rendering with string attributes
(disallowing object types that break during SSR stringification), import the
static type augmentation module in your project:

```tsx
import type {} from '@googlemaps/react/static';
```

Alternatively, use the standard side-effect import (this is supported by more
tools, but emits an import of the package's empty runtime module):

```tsx
import '@googlemaps/react/static';
```

When imported, `gmp-*` element props (like `center="37.422,-122.084"`) will
accept formatted HTML attribute strings, while disallowing complex objects that
would corrupt into `"[object Object]"` during server rendering.

> [!IMPORTANT]
> **Loading the Maps API for Static HTML:** `<MapsSetup />` and
> `<MapsLibraryLoader />` rely on dynamic library loading intended for
> interactive
> client-side rendering.
>
> When rendering static `gmp-*` HTML without client components, skip
> `<MapsSetup />` and load the Google Maps JavaScript API directly in your page
> `<head>` with the required `libraries` parameter so the browser can upgrade
> the
> custom elements:
>
> ```html
> <script
>   src="https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY"
>   async
>   defer
> ></script>
> ```

> [!CAUTION]
> **Advised Against for Client-Hydrated Applications**: Do not use this static
> pattern in applications where React hydrates on the client (Next.js, Vite,
> Remix, React Router). Early custom element upgrade triggers attribute-diffing
> hydration errors, and later client re-renders will fail to bind property
> updates. Use this pattern strictly for zero-client-JS environments like pure
> Astro or static export scripts. Never use `suppressHydrationWarning`.

## Contributing

Contributions are welcome and encouraged. If you would like to contribute, send
us a [Pull Request][github-pull-request] and refer to the Google Maps Platform
open source
[Code of Conduct][github-code-of-conduct]
and [Contributing Guide][github-contributing-guide].

## Terms of Service

This library uses Google Maps Platform services. Use of Google Maps Platform
services through this library is subject to the Google Maps Platform
[Terms of Service][gcp-tos].

This library is not a Google Maps Platform Core Service. Therefore, the Google
Maps Platform Terms of Service, Technical Support Services Guidelines, Service
Level Agreements, and Deprecation Policy do not apply to the code in this
library.

### European Economic Area (EEA) developers

If your billing address is in the European Economic Area, effective on 8 July
2025, the [Google Maps Platform EEA Terms of Service][gcp-eea-tos] will apply to
your use of the Services. Functionality varies by region.
[Learn more][gmp-eea-faq].

## Support

This library is offered via an open source [license][license-apache-2]. It is
not governed by the Google Maps Platform
Support [Technical Support Services Guidelines][gcp-tssg],
[SLA][gcp-sla], or [Deprecation Policy][gcp-deprecation-policy]. However, any
Google Maps Platform services used by the library remain subject to the Google
Maps Platform Terms of Service.

This library adheres to [semantic versioning][semver] to indicate when
backwards-incompatible changes are introduced.

If you find a bug or have a feature request, please
[create an issue][github-create-issue] on GitHub. For technical questions from
other Google Maps Platform developers, use one of
the [developer community channels][gmp-developer-community]. You can also
discuss this library on the [Discord server][discord-gmp].

[discord-gmp]: https://discord.gg/hYsWbmk
[gcp-deprecation-policy]: https://cloud.google.com/maps-platform/terms
[gcp-eea-tos]: https://cloud.google.com/terms/maps-platform/eea
[gcp-sla]: https://cloud.google.com/maps-platform/terms/sla
[gcp-tos]: https://cloud.google.com/maps-platform/terms
[gcp-tssg]: https://cloud.google.com/maps-platform/terms/tssg
[github-code-of-conduct]: https://github.com/googlemaps/.github/blob/master/CODE_OF_CONDUCT.md
[github-contributing-guide]: https://github.com/googlemaps/.github/blob/master/CONTRIBUTING.md
[github-create-issue]: https://github.com/googlemaps/react/issues/new/choose
[github-pull-request]: https://github.com/googlemaps/react/compare
[github-api-loader]: https://github.com/googlemaps/js-api-loader/#documentation
[github-api-loader-setoptions]: https://github.com/googlemaps/js-api-loader/#setoptionsoptions-apioptions-void
[gmp-api-key]: https://developers.google.com/maps/documentation/javascript/get-api-key
[gmp-demo-key]: https://developers.google.com/maps/demo-key
[gmp-developer-community]: https://developers.google.com/maps/developer-community
[gmp-eea-faq]: https://developers.google.com/maps/comms/eea/faq
[gmp-js-api]: https://developers.google.com/maps/documentation/javascript
[gmp-js-api-docs]: https://developers.google.com/maps/documentation/javascript
[gmp-js-web-components-docs]: https://developers.google.com/maps/documentation/javascript/web-components
[gmp-project]: https://developers.google.com/maps/documentation/javascript/cloud-setup#enabling-apis
[gmp-signup]: https://console.cloud.google.com/google/maps-apis/start
[license-apache-2]: https://www.apache.org/licenses/LICENSE-2.0
[npm-package]: https://www.npmjs.com/package/@googlemaps/react
[react-compiler]: https://react.dev/learn/react-compiler
[react-custom-elements-docs]: https://react.dev/reference/react-dom/components#custom-html-elements
[stackoverflow-google-maps]: https://stackoverflow.com/questions/tagged/google-maps
[react-rsc]: https://react.dev/reference/rsc/server-components
[react-rsc-useclient]: https://react.dev/reference/rsc/use-client
[react-suspense]: https://react.dev/reference/react/Suspense
[semver]: https://semver.org
