# Next.js Example for `@googlemaps/react`

This example demonstrates how to use `@googlemaps/react` with **Next.js (App
Router)**.

## Key SSR Considerations

When rendering Google Maps web components (`<gmp-map>`, `<gmp-map-3d>`,
`<gmp-marker-3d>`, etc.) in Next.js:

1. **Built-in SSR protection with `MapsLibraryLoader` (Simple Variant)**:
   `MapsLibraryLoader` automatically checks if it is running on the server and
   returns its `fallback` UI (e.g. `<MapPlaceholder />`). `<gmp-map-3d>` custom
   elements are never evaluated during SSR, avoiding `[object Object]` attribute
   serialization issues.

2. **Dynamic import with `ssr: false` (Advanced Variant)**: If your map
   component accesses browser-only APIs outside `useEffect` (e.g., `window`,
   `localStorage`), relies on third-party non-SSR-safe packages, or requires
   code-splitting into a separate JS bundle, import the component using
   `dynamic(() => import('./components/LocationsMap'), { ssr: false, loading: MapPlaceholder })`.

In the latter case, your Map component will have two seperate loading phases:
first while Next.js is dynamically loading the JS for the component and then
while the `MapsLibraryLoader` component loads the Google Maps JavaScript API.
By sharing a placeholder component across fallbacks, the visual loading state
remains identical during these two phases.

## Running the Example

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set your Google Maps API key in `.env`:

   ```bash
   GOOGLE_MAPS_API_KEY=YOUR_API_KEY
   ```

   _Note: In this example, the API key is accessed in a Server Component
   (`app/layout.tsx`) and passed to the client via props. Therefore, the `NEXT_PUBLIC_`
   prefix is not required.

3. Start the dev server with

   ```bash
   npm run dev
   ```
