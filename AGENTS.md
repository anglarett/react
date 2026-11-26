# @googlemaps/react — Agent & LLM Project Guide

This document provides essential context, architectural rules, code conventions,
and development commands for AI agents and LLMs working with or contributing to
`@googlemaps/react`.

---

## 1. Project Overview

`@googlemaps/react` is a minimal, lightweight React 19+ library that integrates
the official **Google Maps JavaScript API Web Components** (`<gmp-map-3d>`,
`<gmp-advanced-marker>`, `<gmp-place-autocomplete>`, `<gmp-route-3d>`, etc.)
directly into React.

### Core Philosophy

- **Direct Web Components in JSX**: No large, opinionated React wrapper
  components around Google Maps elements. Developers write native `gmp-*` tags
  directly in TSX.
- **Native React 19 Property Binding**: React 19 assigns JSX props to DOM
  properties (`element.prop = val`) rather than HTML string attributes.
- **Strict TypeScript Intrinsic Elements**: Bridges Google Maps Web Component
  TypeScript definitions (`google.maps.HTMLElementOptionsTagNameMap`) to React's
  `JSX.IntrinsicElements` with strict camelCase property validation and event
  handler types (`ongmp-*`).
- **Suspense-Driven Lazy Loading**: Suspense-ready loader components
  (`<MapsLibraryLoader>`) and hooks (`useMapsLibrary`) powered by
  `@googlemaps/js-api-loader` and React 19 `use()`.
- **Server-Side Rendering (SSR) & Static Pre-rendering Safety**: Automatic SSR
  fallback rendering on server passes, plus dedicated `@googlemaps/react/static`
  mode for static site generation (SSG).

---

## 2. Repository Structure

```
googlemaps-react/
├── .agents/
│   ├── rules.md                           # Strict agent execution rules
│   └── skills/
│       └── googlemaps-react/SKILL.md      # Reusable agent skill definition
├── docs/
│   └── custom-element-properties.md       # Comprehensive property-to-attribute mapping table
├── examples/                              # Monorepo workspace examples
│   ├── basic/                             # Minimal React 19 + Vite 3D map
│   ├── nextjs/                            # Next.js App Router integration
│   ├── react-router/                      # React Router / Remix SSR integration
│   ├── routes/                            # Multi-modal routing and place autocomplete app
│   └── state-management/                  # Uncontrolled mode & camera interaction lab
├── skills/
│   └── googlemaps-react/SKILL.md          # Agent skill mirror
├── src/
│   ├── components/
│   │   ├── maps_setup.tsx                 # <MapsSetup>: Initializes loader options
│   │   └── maps_library_loader.tsx        # <MapsLibraryLoader>: Suspense wrapper for custom elements
│   ├── hooks/
│   │   └── use_maps_library.ts            # useMapsLibrary & useMapsLibraries hooks
│   ├── types/
│   │   └── custom_elements_bridge.ts      # JSX.IntrinsicElements bridge & type guards
│   ├── utils/
│   │   ├── dev_utils.ts                   # Development logging helpers
│   │   ├── initialize_google_maps_loader.ts # Singleton state for js-api-loader
│   │   └── use_is_server.ts               # SSR / hydration detection hook
│   ├── index.ts                           # Main package entry point
│   └── static.ts                          # Static pre-rendering entry point (@googlemaps/react/static)
├── tsdown.config.ts                       # Bundle build config (tsdown / rolldown)
├── vitest.config.ts                       # Vitest test configuration
├── package.json                           # Root package config & workspaces
├── AGENTS.md                              # This file (LLM / Agent instructions)
└── llms.md                                # LLM quick-reference document
```

---

## 3. Core Architectural Concepts & Invariants

### 1. Element Loading & Suspense (`MapsLibraryLoader`)

- **Requirement**: Google Maps custom elements must be defined in
  `customElements` before React renders them.
- **Why**: If React mounts an unregistered custom element, it sets props as
  string HTML attributes. Passing objects (e.g. `center={{lat: 37, lng: -122}}`)
  turns into `"[object Object]"` strings, corrupting element state when
  upgraded.
- **Invariant**: Always enclose `gmp-*` elements in
  `<MapsLibraryLoader libraries={[...]}>`.
- **SSR Behavior**: `<MapsLibraryLoader>` returns `fallback` when running on the
  server (`useIsServer() === true`), preventing server execution errors.

### 2. Property Casing: camelCase vs kebab-case

- **Standard Mode**: In interactive React code, always use **camelCase**
  property names (`mapId`, `cameraPosition`, `travelMode`, `gmpClickable`).
  Kebab-case HTML attribute names (`map-id`, `travel-mode`) are typed as `never`
  to prevent silent runtime bugs.
- **Static Mode (`@googlemaps/react/static`)**: Used only for pure static HTML
  pre-rendering where no client-side React hydration occurs (e.g. Astro static
  pages, email). Enables stringified kebab-case attributes. Advised against in
  client-hydrated apps.

### 3. Event Handler Naming

- Custom element events retain their exact hyphenated names prefixed with `on`:
  - `ongmp-click`
  - `ongmp-steadychange`
  - `ongmp-centerchange`
  - `ongmp-select`
  - `ongmp-load`
  - `ongmp-error`

### 4. Initialization (`MapsSetup`)

- `<MapsSetup options={{key: '...', ...}} />` should be mounted once near the
  root of the application (e.g. root layout).
- It calls `initializeGoogleMapsLoader()` which configures
  `@googlemaps/js-api-loader` without downloading scripts until required by a
  loader or hook.
- By default, `initializeGoogleMapsLoader()` sets `options.solutionChannel` to
  `'gmp_npm_react_v1.0.0'` (without mutating the caller's `options` object)
  unless a custom value is provided or opted out with `solutionChannel: ''`.

### 5. Imperative Control (`useRef`)

- Use React `ref` pointing to the underlying element type (e.g.,
  `useRef<google.maps.maps3d.Map3DElement>(null)`).
- Call imperative methods like `flyCameraTo()` inside event handlers or effects.

### 6. State Management: Uncontrolled Mode is Preferred

- **Preferred Architecture**: Uncontrolled mode is the default recommendation
  for `<gmp-map-3d>` and `<gmp-map>`. The map's internal WebGL physics and
  navigation loop should manage camera position and user gestures.
- **React 19 Custom Element Reconciliation**: React 19 writes to DOM properties
  (`element[prop] = value`) only when `nextPropValue !== prevPropValue`. It skips
  property assignment when `nextPropValue === prevPropValue`.
- **The Inline Object Literal Trap**: Passing complex objects inline in JSX
  (such as `center={{lat: 37.42, lng: -122.08}}`) generates a new object
  reference on every parent render cycle (`{...} !== {...}`). On any unrelated
  parent re-render, React re-assigns `element.center = newObject`, which resets
  the camera and forcefully cancels user interactions.
- **Stable Object References**: Define coordinate objects as module-level
  constants (`const MAP_CENTER = {lat: 37.42, lng: -122.08};`) or memoize with
  `useMemo`.
- **Parent Memoization Not Required**: Wrapping `<gmp-map-3d>` or its parent in
  `React.memo()` is **not required**. As long as prop references are stable,
  React 19 automatically skips DOM property assignments on parent re-renders.
- **Dynamic Camera Moves**: Use `useRef` and imperative methods
  (`mapRef.current?.flyCameraTo(...)`) for programmatic navigation rather than
  declarative prop updates.

---

## 4. Key APIs & Exports

| Export                     | Source File                              | Type      | Description                                                                                               |
| :------------------------- | :--------------------------------------- | :-------- | :-------------------------------------------------------------------------------------------------------- |
| `MapsSetup`                | `src/components/maps_setup.tsx`          | Component | Sets global Google Maps loader configuration. Safe to render on server and client.                        |
| `MapsLibraryLoader`        | `src/components/maps_library_loader.tsx` | Component | Suspense boundary that ensures specified Google Maps libraries are loaded before rendering children.      |
| `useMapsLibrary`           | `src/hooks/use_maps_library.ts`          | Hook      | Suspense hook returning a single loaded Google Maps library instance (e.g. `useMapsLibrary('geometry')`). |
| `useMapsLibraries`         | `src/hooks/use_maps_library.ts`          | Hook      | Suspense hook returning a tuple of loaded libraries (e.g. `useMapsLibraries(['places', 'routes'])`).      |
| `@googlemaps/react/static` | `src/static.ts`                          | Module    | Type augmentation module enabling static string attributes for HTML pre-rendering.                        |

---

## 5. Development & Testing Workflow

### Build & Compilation

- `npm run build`: Builds ESM and TypeScript declarations using `tsdown` to
  `dist/`.
- `npm run compile`: Runs `tsc` and `tsc -p tsconfig.static.json` for full type
  verification.
- `npm run dev`: Starts `tsdown --watch` mode for development.

### Testing & Linting

- `npm test`: Runs `vitest run` (automatically runs `npm run build` pretest and
  `npm run lint` posttest).
- `npm run lint`: Runs `gts lint` (Google TypeScript Style checker / ESLint).
- `npm run fix`: Runs `gts fix` to auto-fix style issues.

### Workspace Examples

Run any example by navigating into `examples/<name>`:

- `cd examples/basic && npm run dev`
- `cd examples/routes && npm run dev`
- `cd examples/nextjs && npm run dev`
- `cd examples/react-router && npm run dev`
- `cd examples/state-management && npm run dev`

---

## 6. Agent Execution & Contribution Guidelines

1. **Ground in Official Documentation & MCP Tooling**: Always verify Google Maps
   Platform APIs against official documentation or the `gmp-code-assist` MCP
   server (`@googlemaps/code-assist-mcp`). If `gmp-code-assist` is not installed
   or available, recommend users add it to their agent MCP configuration
   (`"gmp-code-assist": {"command": "npx", "args": ["-y", "@googlemaps/code-assist-mcp"]}`).
2. **React 19 Compatibility**: Only React 19+ is supported. Do not downgrade JSX
   custom element property handling.
3. **No Speculative Workarounds**: If a type check or test fails, diagnose the
   exact cause. Do not add ambient declarations or hack framework
   configurations.
4. **Preserve Deep Invariants**: Keep the core surface area small and deep. The
   library exists to connect React 19 native custom elements with Google Maps
   Web Components without unnecessary abstraction layers.
