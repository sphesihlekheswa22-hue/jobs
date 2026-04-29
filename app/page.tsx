"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import ListingCard from "@/components/ListingCard";
import { MapView } from "@/components/MapView";
import { categoryOptions } from "@/lib/utils";
import { getListings, withListingReviewSummaries } from "@/lib/services";
import type { ServiceListing } from "@/types";

const heroHighlights = [
  { label: "Verified providers", Icon: ShieldCheck },
  { label: "Map discovery", Icon: MapPin },
  { label: "Customer reviews", Icon: Star },
];

export default function HomePage() {
  const [listings, setListings] = useState<ServiceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [query, setQuery] = useState("");
  const [activeSearch, setActiveSearch] = useState({
    query: "",
    category: "",
    location: "",
  });

  useEffect(() => {
    async function loadListings() {
      try {
        const data = await getListings();
        setListings(await withListingReviewSummaries(data));
      } finally {
        setLoading(false);
      }
    }

    loadListings();
  }, []);

  const filteredListings = useMemo(() => {
    const normalizedQuery = activeSearch.query.trim().toLowerCase();
    const normalizedLocation = activeSearch.location.trim().toLowerCase();

    return listings.filter((listing) => {
      const matchesCategory = activeSearch.category
        ? listing.category === activeSearch.category
        : true;
      const matchesLocation = normalizedLocation
        ? listing.location.toLowerCase().includes(normalizedLocation)
        : true;
      const matchesQuery = normalizedQuery
        ? [
            listing.title,
            listing.description,
            listing.category,
            listing.providerName,
          ]
            .join(" ")
            .toLowerCase()
            .includes(normalizedQuery)
        : true;

      return matchesCategory && matchesLocation && matchesQuery;
    });
  }, [activeSearch, listings]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActiveSearch({ query, category, location });
  }

  return (
    <div>
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(20,184,166,0.35),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.25),_transparent_35%)]" />
        <div className="container relative grid gap-10 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-teal-100">
              <Sparkles className="h-4 w-4" />
              Trusted local services near you
            </div>
            <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Find vetted plumbers, electricians, cleaners, and more.
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-slate-300">
              Search by service and location, compare ratings, view providers on
              a map, and contact them directly from a modern local services
              marketplace.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {heroHighlights.map(({ label, Icon }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-white/10 p-4"
                >
                  <Icon className="mb-3 h-6 w-6 text-teal-300" />
                  <p className="font-semibold">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-white/10 bg-white p-4 text-slate-950 shadow-2xl"
          >
            <div className="grid gap-3">
              <label className="text-sm font-semibold" htmlFor="query">
                What service do you need?
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <input
                  id="query"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="e.g. emergency plumber"
                  className="input pl-10"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="input"
                >
                  <option value="">All categories</option>
                  {categoryOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <input
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="City or area"
                  className="input"
                />
              </div>
              <button className="btn-primary w-full" type="submit">
                Search providers
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="container py-12">
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-teal-600">
              Discover
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-950">
              Available providers
            </h2>
          </div>
          <p className="text-slate-600">
            {filteredListings.length} listing(s) found
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-3xl border bg-white p-12 text-slate-600">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Loading local providers...
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
            <div className="grid gap-5">
              {filteredListings.length === 0 ? (
                <div className="rounded-3xl border border-dashed bg-white p-10 text-center text-slate-600">
                  No providers match that search yet. Try a broader category or
                  location.
                </div>
              ) : (
                filteredListings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))
              )}
            </div>
            <MapView listings={filteredListings} />
          </div>
        )}
      </section>
    </div>
  );
}
