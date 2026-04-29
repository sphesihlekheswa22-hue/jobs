"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Edit3,
  PlusCircle,
  Trash2,
  UserCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  createListing,
  deleteListing,
  getProviderListings,
  updateListing,
  updateUserProfile,
} from "@/lib/services";
import type { ListingFormValues, ServiceListing } from "@/types";
import ListingForm from "@/components/ListingForm";
import { useRouter } from "next/navigation";

const emptyListing: ListingFormValues = {
  title: "",
  category: "plumber",
  description: "",
  priceRange: "",
  location: "",
  contactInfo: "",
  latitude: "",
  longitude: "",
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, profile, loading, refreshProfile } = useAuth();
  const [listings, setListings] = useState<ServiceListing[]>([]);
  const [listingForm, setListingForm] =
    useState<ListingFormValues>(emptyListing);
  const [editingListing, setEditingListing] = useState<ServiceListing | null>(
    null,
  );
  const [profileForm, setProfileForm] = useState({
    name: "",
    location: "",
    phone: "",
    profileImage: "",
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const isProvider = profile?.role === "provider";

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, router, user]);

  useEffect(() => {
    if (profile) {
      setProfileForm({
        name: profile.name,
        location: profile.location,
        phone: profile.phone,
        profileImage: profile.profileImage ?? "",
      });
    }
  }, [profile]);

  useEffect(() => {
    async function loadListings() {
      if (!user || !isProvider) return;
      const providerListings = await getProviderListings(user.uid);
      setListings(providerListings);
    }

    loadListings();
  }, [isProvider, user]);

  const profileUrl = useMemo(() => {
    if (!user || !isProvider) return "";
    return `/providers/${user.uid}`;
  }, [isProvider, user]);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;

    setBusy(true);
    setMessage("");

    try {
      await updateUserProfile(user.uid, {
        name: profileForm.name,
        location: profileForm.location,
        phone: profileForm.phone,
        profileImage: profileForm.profileImage,
      });
      await refreshProfile();
      setMessage("Profile updated successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not update profile.",
      );
    } finally {
      setBusy(false);
    }
  };

  const saveListing = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !profile) return;

    setBusy(true);
    setMessage("");

    try {
      if (editingListing) {
        await updateListing(editingListing.id, profile, listingForm);
        setMessage("Listing updated.");
      } else {
        await createListing(profile, listingForm);
        setMessage("Listing created.");
      }

      setListings(await getProviderListings(user.uid));
      setListingForm(emptyListing);
      setEditingListing(null);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not save listing.",
      );
    } finally {
      setBusy(false);
    }
  };

  const startEditing = (listing: ServiceListing) => {
    setEditingListing(listing);
    setListingForm({
      title: listing.title,
      category: listing.category,
      description: listing.description,
      priceRange: listing.priceRange,
      location: listing.location,
      contactInfo: listing.contactInfo,
      latitude: listing.coordinates?.lat?.toString() ?? "",
      longitude: listing.coordinates?.lng?.toString() ?? "",
    });
  };

  const removeListing = async (listingId: string) => {
    if (!user || !window.confirm("Delete this listing?")) return;
    await deleteListing(listingId);
    setListings(await getProviderListings(user.uid));
  };

  if (loading || !profile) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center px-4">
        <div className="rounded-3xl bg-white px-8 py-6 shadow-sm">
          Loading dashboard...
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-3xl bg-slate-950 p-8 text-white shadow-xl sm:flex-row sm:items-center">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-200">
            Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-bold">
            Welcome back, {profile.name}
          </h1>
          <p className="mt-2 text-slate-300">
            {isProvider
              ? "Manage your local service listings and public profile."
              : "Track provider conversations and reviews from one place."}
          </p>
        </div>
        {profile.verified && (
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-4 py-2 text-sm font-semibold text-emerald-200">
            <CheckCircle2 className="h-4 w-4" /> Verified provider
          </span>
        )}
      </div>

      {message && (
        <div className="mb-6 rounded-2xl border border-cyan-100 bg-cyan-50 px-5 py-3 text-sm font-medium text-cyan-800">
          {message}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <UserCircle className="h-6 w-6 text-cyan-600" />
            <h2 className="text-xl font-bold text-slate-950">
              Profile details
            </h2>
          </div>
          <form className="space-y-4" onSubmit={saveProfile}>
            <label className="block text-sm font-semibold text-slate-700">
              Name
              <input
                required
                className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-500"
                value={profileForm.name}
                onChange={(event) =>
                  setProfileForm((value) => ({
                    ...value,
                    name: event.target.value,
                  }))
                }
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Location
              <input
                required
                className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-500"
                value={profileForm.location}
                onChange={(event) =>
                  setProfileForm((value) => ({
                    ...value,
                    location: event.target.value,
                  }))
                }
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Phone
              <input
                required
                className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-500"
                value={profileForm.phone}
                onChange={(event) =>
                  setProfileForm((value) => ({
                    ...value,
                    phone: event.target.value,
                  }))
                }
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Profile image URL
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-500"
                value={profileForm.profileImage}
                onChange={(event) =>
                  setProfileForm((value) => ({
                    ...value,
                    profileImage: event.target.value,
                  }))
                }
              />
            </label>
            <button
              disabled={busy}
              className="w-full rounded-2xl bg-slate-950 px-5 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Save profile
            </button>
          </form>
        </section>

        {isProvider ? (
          <section className="space-y-8">
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-950">
                    {editingListing ? "Edit listing" : "Create listing"}
                  </h2>
                  <p className="text-sm text-slate-500">
                    Listings appear in search and on your public profile.
                  </p>
                </div>
                {profileUrl && (
                  <Link
                    className="text-sm font-semibold text-cyan-700 hover:text-cyan-900"
                    href={profileUrl}
                  >
                    View public profile
                  </Link>
                )}
              </div>
              <ListingForm
                busy={busy}
                form={listingForm}
                editing={Boolean(editingListing)}
                onSubmit={saveListing}
                onChange={setListingForm}
                onCancel={() => {
                  setEditingListing(null);
                  setListingForm(emptyListing);
                }}
              />
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <PlusCircle className="h-5 w-5 text-cyan-600" />
                <h2 className="text-xl font-bold text-slate-950">
                  Your listings
                </h2>
              </div>
              <div className="space-y-4">
                {listings.length === 0 ? (
                  <p className="rounded-2xl bg-slate-50 p-5 text-sm text-slate-600">
                    No listings yet. Create your first service to start
                    receiving inquiries.
                  </p>
                ) : (
                  listings.map((listing) => (
                    <article
                      key={listing.id}
                      className="rounded-2xl border border-slate-200 p-5"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row">
                        <div>
                          <h3 className="font-bold text-slate-950">
                            {listing.title}
                          </h3>
                          <p className="mt-1 text-sm text-slate-600">
                            {listing.description}
                          </p>
                          <p className="mt-2 text-sm font-semibold text-cyan-700">
                            {listing.priceRange}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
                            onClick={() => startEditing(listing)}
                            type="button"
                            aria-label={`Edit ${listing.title}`}
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100"
                            onClick={() => removeListing(listing.id)}
                            type="button"
                            aria-label={`Delete ${listing.title}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          </section>
        ) : (
          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-950">
              Past interactions
            </h2>
            <p className="mt-3 text-slate-600">
              This MVP stores reviews immediately. Booking history and saved
              providers can be connected here next.
            </p>
            <Link
              className="mt-6 inline-flex rounded-2xl bg-cyan-600 px-5 py-3 font-semibold text-white hover:bg-cyan-700"
              href="/"
            >
              Find a local provider
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
