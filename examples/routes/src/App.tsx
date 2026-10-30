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

import React, {useState, useCallback, useRef} from 'react';
import {MapsSetup, MapsLibraryLoader} from '@googlemaps/react';

const API_KEY = import.meta.env.GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY';

// Default locations in London producing a multimodal transit route
const DEFAULT_ORIGIN = 'Royal Observatory Greenwich, London';
const DEFAULT_DESTINATION = 'Mile End Park, London';

interface RouteSummary {
  distance?: string;
  duration?: string;
  departureTime?: string;
  steps?: string[];
}

interface RouteParams {
  origin: google.maps.places.Place | string;
  destination: google.maps.places.Place | string;
  departureTime: Date;
}

const timeFmt = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: 'numeric',
});

function RoutesApp() {
  const [origin, setOrigin] = useState<google.maps.places.Place | string>(
    DEFAULT_ORIGIN,
  );
  const [destination, setDestination] = useState<
    google.maps.places.Place | string
  >(DEFAULT_DESTINATION);

  const [routeParams, setRouteParams] = useState<RouteParams | null>(null);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const routeRef = useRef<google.maps.routes.Route3DElement>(null);

  // triggered when <gmp-route-3d> fires 'gmp-load' upon route calculation
  const handleRouteLoad = useCallback(() => {
    setIsLoading(false);
    setError(null);

    // access computed routes array from Route3DElement ref
    const route = routeRef.current?.routes?.[0] as google.maps.routes.Route;
    const leg = route?.legs?.[0];

    if (!route || !leg) return;

    // extract multiModalSegments from stepsOverview and use API native instructions directly
    const segments = leg.stepsOverview?.multiModalSegments || [];
    const steps = segments
      .map(seg => {
        if (seg.travelMode === 'TRANSIT') {
          const departureTime =
            leg.steps[seg.stepStartIndex].transitDetails?.departureTime;

          return (
            (seg.instructions || '') +
            (departureTime ? ` (${timeFmt.format(departureTime)})` : '')
          );
        }

        return seg.instructions;
      })
      .filter(Boolean) as string[];

    const summary: RouteSummary = {
      distance: route.localizedValues?.distance ?? '',
      duration: route.localizedValues?.duration ?? '',
      steps,
    };

    setRouteSummary(summary);
  }, []);

  // triggered when <gmp-route-3d> fires 'gmp-error'
  const handleRouteError = useCallback(() => {
    setIsLoading(false);
    setRouteSummary(null);
    setError(
      'Failed to compute public transport route. Try selecting another origin or destination.',
    );
  }, []);

  // triggered when a place is selected in <gmp-place-autocomplete>
  const handlePlaceSelect = useCallback(
    async (
      event: google.maps.places.PlacePredictionSelectEvent,
      setter: (loc: google.maps.places.Place | string) => void,
    ) => {
      const place = event.placePrediction.toPlace();
      await place.fetchFields({fields: ['location', 'displayName']});
      if (!place.location) return;

      setError(null);
      setter(place);
    },
    [],
  );

  const calculateRoute = useCallback(() => {
    if (!origin || !destination) return;
    setIsLoading(true);
    setError(null);
    setRouteSummary(null);
    setRouteParams({
      origin,
      destination,
      departureTime: new Date(),
    });
  }, [origin, destination]);

  return (
    <>
      <main>
        <gmp-map-3d
          center={{lat: 51.5074, lng: -0.1278}}
          range={50_000}
          tilt={60}
        >
          {/* <gmp-route-3d> component renders 3D transit routes on the 3D map */}
          {routeParams && (
            <gmp-route-3d
              ref={routeRef}
              origin={routeParams.origin}
              destination={routeParams.destination}
              departureTime={routeParams.departureTime}
              travelMode="TRANSIT"
              autofitsCamera
              ongmp-load={handleRouteLoad}
              ongmp-error={handleRouteError}
            />
          )}
        </gmp-map-3d>
      </main>

      <aside className="floating-panel">
        <h1>Routes API Example</h1>

        <gmp-place-autocomplete
          value={
            typeof origin === 'string' ? origin : origin?.displayName || ''
          }
          placeholder="Origin"
          ongmp-select={event => handlePlaceSelect(event, setOrigin)}
        />
        <gmp-place-autocomplete
          value={
            typeof destination === 'string'
              ? destination
              : destination?.displayName || ''
          }
          placeholder="Destination"
          ongmp-select={event => handlePlaceSelect(event, setDestination)}
        />

        <button onClick={calculateRoute} disabled={!origin || !destination}>
          Compute Route
        </button>

        {/* Status Indicators & Route Info Overlay */}
        {isLoading && (
          <div className="status loading">Calculating transit route...</div>
        )}

        {error && <div className="status error">{error}</div>}

        {routeSummary && (
          <div>
            <h2>Summary</h2>
            <ul>
              {routeSummary.distance && (
                <li>Distance: {routeSummary.distance}</li>
              )}
              {routeSummary.duration && (
                <li>Duration: {routeSummary.duration}</li>
              )}
              {routeSummary.departureTime && (
                <li>Departure: {routeSummary.departureTime}</li>
              )}
            </ul>

            {routeSummary.steps && routeSummary.steps.length > 0 && (
              <>
                <h2>Steps</h2>
                <ul>
                  {routeSummary.steps.map((stepText, index) => (
                    <li key={index}>{stepText}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </aside>
    </>
  );
}

function App() {
  return (
    <>
      {/* At the time of writing, alpha channel is needed to use the
          route.create3DPolylines() and route.createPopover() functions. */}
      <MapsSetup options={{key: API_KEY, v: 'alpha'}} />
      <MapsLibraryLoader
        libraries={['maps3d', 'places', 'routes']}
        fallback={<div className="loading-message">Loading Map...</div>}
      >
        <RoutesApp />
      </MapsLibraryLoader>
    </>
  );
}

export default App;
