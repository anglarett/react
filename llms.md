# @googlemaps/react

> Minimal React 19+ bindings for Google Maps Platform Web Components
> (`<gmp-*>`).

## Overview

`@googlemaps/react` integrates official Google Maps JavaScript API Web
Components (`<gmp-map-3d>`, `<gmp-advanced-marker>`,
`<gmp-place-autocomplete>`, `<gmp-route-3d>`, etc.) directly into React 19 JSX
without wrapper components.

## Key Invariants & Rules

1. **Wrap Elements in `<MapsLibraryLoader>`**: Google Maps Web Components must
   be registered in `customElements` before React renders them. Always wrap
   trees with `gmp-*` tags in `<MapsLibraryLoader libraries={[...]}>` to prevent
   prop stringification (`[object Object]`).
2. **Use camelCase JS Properties**: React 19 binds props directly to DOM
   properties. Use `center={{lat: 37, lng: -122}}` and `mapId="DEMO"`, NOT
   kebab-case attributes like `map-id`.
3. **Event Naming**: Use exact lowercase hyphenated events prefixed with `on`:
   `ongmp-click`, `ongmp-steadychange`, `ongmp-centerchange`, `ongmp-select`,
   `ongmp-load`, `ongmp-error`.
4. **Initialize Loader Once (Self-Closing Only)**: Render
   `<MapsSetup options={{key: 'API_KEY'}} />` as a self-closing sibling near the
   app root. Never wrap children in `<MapsSetup>` — it returns `null` and does
   not accept `children` (by design, so it can live in a Next.js Server
   Component `layout.tsx`).
5. **Imperative Access**: Attach `ref` typed to SDK element (e.g.
   `useRef<google.maps.maps3d.Map3DElement>(null)`).
6. **Static HTML Mode (Niche / Advised Against)**: Strictly for zero-client-JS
   HTML generation (e.g. standard Astro static builds, email templates). Import
   `@googlemaps/react/static` and pass kebab-case string attributes. Advised
   against in all client-hydrated apps.
7. **Never Use Manual `<script>`**: Never load the Google Maps
   API script directly in `<head>`. This can cause a timing race condition
   where early custom element registration triggers hydration mismatch
   warnings. Never suppress hydration warnings with
   `suppressHydrationWarning`; always use dynamic loading via `<MapsSetup>`
   and `<MapsLibraryLoader>`.
8. **Uncontrolled Mode Preferred**: Use uncontrolled mode for maps. React 19+
   assigns DOM properties only when `next !== prev`. Avoid passing inline object
   literals (e.g. `center={{lat, lng}}`) to the gmp custom elements as new
   references trigger property assignment and can reset camera navigation. Use
   stable module-level constants (`const MAP_CENTER = {...}`) or `useMemo`.
   Use `useRef` + `flyCameraTo()` or intentional update of the camera props
   to control camera movement.
9. **Wrap Loaders in a React `<ErrorBoundary>`**: `<MapsLibraryLoader>` only
   wraps `<Suspense>`, not an error boundary. `useMapsLibrary` /
   `useMapsLibraries` clear their cache and re-throw via React 19 `use()` on
   failure, so wrap `<MapsLibraryLoader>` in an `<ErrorBoundary>` to catch and
   retry load errors.

## API Reference

### `<MapsSetup options={APIOptions} />`

Configures global Google Maps loader options. Self-closing sibling component
that returns `null` (does not accept `children`). Does not trigger network
requests until components/hooks load libraries.
See `setOptions()` from `@googlemaps/js-api-loader` for the full list of
options.

- `options.key`: Google Maps API Key
- `options.v`: API version (e.g., `'weekly'`, `'alpha'`)
- `options.libraries`: Default libraries
- `options.solutionChannel`: Usage attribution channel (defaults to
  `'gmp_npm_react_v1.0.0'`; set to `''` to opt out)

### `<MapsLibraryLoader libraries={LibraryName[]} fallback={ReactNode}>{children}</MapsLibraryLoader>`

Wraps a Suspense boundary ensuring required Google Maps JS libraries are loaded
and web components are registered before mounting `children`.

- Returns `fallback` during SSR.
- Throws error if `libraries` is empty.
- Does not include an error boundary — wrap in a React `<ErrorBoundary>` to
  handle and retry load failures.

### `useMapsLibrary(name: LibraryName)`

Suspense hook (utilizes `use` internally) to import a single `google.maps`
library (e.g., `'geometry'`, `'places'`).
Must be rendered in a Suspense boundary / under `<MapsLibraryLoader>` (and an
`<ErrorBoundary>` to catch/retry rejections).
Destructure the returned library object instead of storing it:
`const {Map3DElement} = useMapsLibrary('maps3d');`

### `useMapsLibraries(names: LibraryName[])`

Suspense hook importing multiple libraries in parallel as a typed tuple. Clears
its cache and re-throws on rejection for an outer `<ErrorBoundary>` to catch and
retry.

### `@googlemaps/react/static`

Type module imported for static HTML generation (disables kebab-case prop type
errors and allows strings and other primitive types for prop values).

## Quick Code Examples

### 1. Basic 3D Map

```tsx
import {MapsSetup, MapsLibraryLoader} from '@googlemaps/react';

export function App() {
  const center = useMem(() => ({lat: 37.422, lng: -122.084}), []);

  return (
    <>
      <MapsSetup options={{key: 'YOUR_API_KEY'}} />
      <MapsLibraryLoader
        libraries={['maps3d']}
        fallback={<div>Loading...</div>}
      >
        <gmp-map-3d center={center} range={5000} tilt={45}>
          <gmp-marker-3d position={center} title="1800 Amphitheatre Pkwy" />
        </gmp-map-3d>
      </MapsLibraryLoader>
    </>
  );
}
```

### 2. Autocomplete & Events

```tsx
import {MapsLibraryLoader} from '@googlemaps/react';
import {useCallback} from 'react';

type PlacePickerProps = {
  onSelect: (p: google.maps.places.Place) => void;
};

export function PlacePicker({onSelect}: PlacePickerProps) {
  const handleSelect = useCallback(async e => {
    const place = e.placePrediction.toPlace();
    await place.fetchFields({fields: ['location', 'displayName']});

    onSelect(place);
  }, []);

  return (
    <MapsLibraryLoader
      libraries={['places']}
      fallback={<div>Loading search...</div>}
    >
      <gmp-place-autocomplete
        placeholder="Search place"
        ongmp-select={handleSelect}
      />
    </MapsLibraryLoader>
  );
}
```

### 3. Imperative Element Methods (`useRef`)

```tsx
import {useRef} from 'react';
import {MapsLibraryLoader} from '@googlemaps/react';

const MAP_CENTER = {lat: 37.422, lng: -122.084};

export function CameraFly() {
  const mapRef = useRef<google.maps.maps3d.Map3DElement>(null);

  const fly = () => {
    mapRef.current?.flyCameraTo({
      endCamera: {center: {lat: 37.422, lng: -122.084}, range: 2000, tilt: 45},
      durationMillis: 1500,
    });
  };

  return (
    <MapsLibraryLoader libraries={['maps3d']}>
      <button onClick={fly}>Fly</button>
      <gmp-map-3d ref={mapRef} center={MAP_CENTER} range={5000} />
    </MapsLibraryLoader>
  );
}
```

## Repository Development Commands

- Build: `npm run build`
- Typecheck: `npm run compile`
- Test: `npm test`
- Lint: `npm run lint`
- Auto-fix lint: `npm run fix`

## Related Resources

- Agent Skill: `skills/googlemaps-react/SKILL.md`
- MCP Server: `gmp-code-assist` (`npx -y @googlemaps/code-assist-mcp`) for live
  Google Maps docs and types
- Examples: `examples/basic`, `examples/routes`, `examples/nextjs`,
  `examples/react-router`, `examples/state-management`
