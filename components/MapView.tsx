"use client";

import {
  GoogleMap,
  InfoWindow,
  MarkerF,
  useLoadScript,
} from "@react-google-maps/api";
import { useMemo, useState } from "react";
import type { ServiceListing } from "@/types";

type MapViewProps = {
  listings: ServiceListing[];
};

const mapContainerStyle = {
  width: "100%",
  height: "420px",
};

const defaultCenter = {
  lat: 40.7128,
  lng: -74.006,
};

export function MapView({ listings }: MapViewProps) {
  const [activeListingId, setActiveListingId] = useState<string | null>(null);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: apiKey,
  });

  const listingsWithCoordinates = useMemo(
    () =>
      listings.flatMap((listing) =>
        typeof listing.coordinates?.lat === "number" &&
        typeof listing.coordinates?.lng === "number"
          ? [{ ...listing, coordinates: listing.coordinates }]
          : [],
      ),
    [listings],
  );

  const center = listingsWithCoordinates[0]?.coordinates ?? defaultCenter;
  const activeListing = listingsWithCoordinates.find(
    (listing) => listing.id === activeListingId,
  );

  if (!apiKey) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
        Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to enable the nearby provider map.
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
        Google Maps could not be loaded. Check your API key and domain
        restrictions.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex h-[420px] animate-pulse items-center justify-center rounded-3xl bg-slate-200 text-slate-500">
        Loading map...
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-sm">
      <GoogleMap
        center={center}
        mapContainerStyle={mapContainerStyle}
        options={{
          clickableIcons: false,
          fullscreenControl: false,
          mapTypeControl: false,
          streetViewControl: false,
        }}
        zoom={listingsWithCoordinates.length > 1 ? 11 : 12}
      >
        {listingsWithCoordinates.map((listing) => (
          <MarkerF
            key={listing.id}
            position={listing.coordinates}
            title={listing.title}
            onClick={() => setActiveListingId(listing.id)}
          />
        ))}

        {activeListing?.coordinates ? (
          <InfoWindow
            position={activeListing.coordinates}
            onCloseClick={() => setActiveListingId(null)}
          >
            <div className="max-w-[220px] space-y-1 p-1">
              <p className="font-semibold text-slate-950">
                {activeListing.title}
              </p>
              <p className="text-sm text-slate-600">{activeListing.location}</p>
              <p className="text-sm font-medium text-emerald-700">
                {activeListing.priceRange}
              </p>
            </div>
          </InfoWindow>
        ) : null}
      </GoogleMap>
    </div>
  );
}
