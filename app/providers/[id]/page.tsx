"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  BadgeCheck,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import ListingCard from "@/components/ListingCard";
import { ReviewForm } from "@/components/ReviewForm";
import { useAuth } from "@/context/AuthContext";
import {
  getAverageRating,
  getProviderListings,
  getProviderReviews,
  getUserProfile,
  withListingReviewSummaries,
} from "@/lib/services";
import {
  formatDate,
  formatPhoneForWhatsapp,
  formatRating,
  whatsappUrl,
} from "@/lib/utils";
import type { Review, ServiceListing, UserProfile } from "@/types";

export default function ProviderProfilePage() {
  const params = useParams<{ id: string }>();
  const providerId = params.id;
  const { user, profile } = useAuth();
  const [provider, setProvider] = useState<UserProfile | null>(null);
  const [listings, setListings] = useState<ServiceListing[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadProviderData() {
    setLoading(true);
    try {
      const [providerProfile, providerListings, providerReviews] =
        await Promise.all([
          getUserProfile(providerId),
          getProviderListings(providerId),
          getProviderReviews(providerId),
        ]);
      setProvider(providerProfile);
      setListings(
        withListingReviewSummaries(providerListings, providerReviews),
      );
      setReviews(providerReviews);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (providerId) {
      loadProviderData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerId]);

  const averageRating = useMemo(() => getAverageRating(reviews), [reviews]);
  const canReview = user && profile?.role === "customer";
  const whatsappPhone = provider?.phone
    ? formatPhoneForWhatsapp(provider.phone)
    : "";

  if (loading) {
    return (
      <main className="container flex min-h-[60vh] items-center justify-center py-16">
        <div className="flex items-center gap-3 rounded-3xl bg-white px-8 py-6 text-slate-600 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading provider profile...
        </div>
      </main>
    );
  }

  if (!provider || provider.role !== "provider") {
    return (
      <main className="container py-16">
        <div className="rounded-3xl border border-dashed bg-white p-10 text-center">
          <h1 className="text-2xl font-bold text-slate-950">
            Provider not found
          </h1>
          <p className="mt-2 text-slate-600">
            This profile may have been removed or is not a provider account.
          </p>
          <Link className="btn-primary mt-6" href="/">
            Back to search
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-slate-50">
      <section className="bg-slate-950 text-white">
        <div className="container grid gap-8 py-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative h-28 w-28 overflow-hidden rounded-3xl bg-slate-800">
              {provider.profileImage ? (
                <Image
                  src={provider.profileImage}
                  alt={provider.name}
                  fill
                  className="object-cover"
                  sizes="112px"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-teal-200">
                  {provider.name.charAt(0)}
                </div>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-4xl font-bold">{provider.name}</h1>
                {provider.verified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-3 py-1 text-sm font-semibold text-emerald-200">
                    <BadgeCheck className="h-4 w-4" />
                    Verified
                  </span>
                ) : null}
              </div>
              <p className="mt-3 flex items-center gap-2 text-slate-300">
                <MapPin className="h-4 w-4" />
                {provider.location}
              </p>
              <p className="mt-2 flex items-center gap-2 text-amber-200">
                <Star className="h-4 w-4 fill-amber-300" />
                {formatRating(averageRating)} average from {reviews.length}{" "}
                review(s)
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/10 p-6">
            <h2 className="text-lg font-bold">Contact provider</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                className="btn-secondary bg-white text-slate-950"
                href={`tel:${provider.phone}`}
              >
                <Phone className="h-4 w-4" />
                Call
              </a>
              {whatsappPhone ? (
                <a
                  className="btn-primary"
                  href={whatsappUrl(
                    whatsappPhone,
                    `Hi ${provider.name}, I found your profile on Local Services Finder.`,
                  )}
                  rel="noreferrer"
                  target="_blank"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="container grid gap-8 py-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-600">
                Services
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-950">
                Available listings
              </h2>
            </div>
            <span className="text-sm text-slate-500">
              {listings.length} listing(s)
            </span>
          </div>
          <div className="grid gap-5">
            {listings.length ? (
              listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  provider={provider}
                />
              ))
            ) : (
              <div className="rounded-3xl border border-dashed bg-white p-8 text-slate-600">
                This provider has not published services yet.
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-6">
          <section className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-950">Reviews</h2>
            <p className="mt-2 text-sm text-slate-600">
              Ratings help customers choose reliable local professionals.
            </p>
            <div className="mt-6 space-y-4">
              {reviews.length ? (
                reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-2xl border border-slate-200 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-slate-950">
                        {review.customerName}
                      </p>
                      <p className="flex items-center gap-1 text-sm font-semibold text-amber-600">
                        <Star className="h-4 w-4 fill-amber-400" />
                        {review.rating}/5
                      </p>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {review.comment}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      {formatDate(review.createdAt)}
                    </p>
                  </article>
                ))
              ) : (
                <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                  No reviews yet.
                </p>
              )}
            </div>
          </section>

          {canReview ? (
            <ReviewForm
              providerId={providerId}
              onReviewCreated={async () => {
                setReviews(await getProviderReviews(providerId));
              }}
            />
          ) : (
            <section className="rounded-3xl border border-dashed bg-white p-6 text-sm text-slate-600">
              Log in as a customer account to leave a rating and comment.
            </section>
          )}
        </aside>
      </section>
    </main>
  );
}
