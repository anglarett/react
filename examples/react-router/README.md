# React Router / Remix Example for `@googlemaps/react`

This example demonstrates how to use `@googlemaps/react` with **React Router
v7 / Remix**.

## Key SSR Considerations

When rendering Google Maps web components (`<gmp-map>`, `<gmp-map-3d>`,
`<gmp-marker-3d>`, etc.) in React Router SSR:

1. **Built-in SSR protection with `MapsLibraryLoader` (Simple Variant)**:
   `MapsLibraryLoader` automatically checks if it is running on the server and
   returns its `fallback` UI (e.g. `<MapPlaceholder />`). `<gmp-*>` custom
   elements are never evaluated during SSR, avoiding `[object Object]` attribute
   serialization issues.

2. **Client-only code and hydration (Advanced Variant)**: Use the mechanism that
   matches the source of the SSR problem:

   - Use a [`.client` module][react-router-client-module], paired with
     [`React.lazy()`][react-lazy] and a `Suspense` boundary, when the module or
     one of its dependencies cannot be evaluated on the server — for example,
     when it accesses `window` or `localStorage` at module scope. A `.client`
     module is excluded from the server bundle, but does not itself
     provide a loading fallback or delay rendering until hydration.

   - Use a client-only guard when the component is safe to import, but should
     render only after client hydration—for example, when it reads browser-only
     state during render or would otherwise cause a hydration mismatch. This
     example includes its own `<ClientOnly>` implementation in
     `./app/components/ClientOnly.tsx`. For a reusable implementation, see the
     [`remix-utils` `ClientOnly` utility][remix-utils-client-only]. Pass the
     same `<MapPlaceholder />` used by `MapsLibraryLoader` as the fallback to
     keep the server and client output visually consistent.

   In both cases, your Map component will have two seperate loading phases:
   first while the component is loading / being hydrated and then while 
   the `MapsLibraryLoader` component loads the Google Maps JavaScript API.
   In both cases, you can use a shared placeholder to keep the visual 
   loading state identical.

## Running the Example

1. Install dependencies:
   ```bash
   npm install
   ```
2. Set your Google Maps API key in `.env`:
   ```bash
   GOOGLE_MAPS_API_KEY=YOUR_API_KEY
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```

[react-router-client-module]: https://reactrouter.com/api/framework-conventions/client-modules
[react-lazy]: https://react.dev/reference/react/lazy
[remix-utils-client-only]: https://github.com/sergiodxa/remix-utils/blob/main/src/client-only.tsx
