"use client";

import Link from "next/link";
import { BadgeCheck, MapPin, MessageCircle, Star } from "lucide-react";
import { ServiceListing, UserProfile } from "@/types";
import { formatPhoneForWhatsapp, formatRating, whatsappUrl } from "@/lib/utils";

type ListingCardProps = {
  listing: ServiceListing;
  provider?: UserProfile | null;
};

export default function ListingCard({ listing, provider }: ListingCardProps) {
  const phone = listing.contactInfo || provider?.phone || "";
  const verified = listing.providerVerified || provider?.verified;

  return (
    <article className="card flex h-full flex-col justify-between p-5">
      <div>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              {listing.category}
            </p>
            <h3 className="mt-1 text-xl font-bold text-slate-950">
              {listing.title}
            </h3>
          </div>
          {verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <BadgeCheck className="h-3.5 w-3.5" />
              Verified
            </span>
          )}
        </div>

        <p className="line-clamp-3 text-sm leading-6 text-slate-600">
          {listing.description}
        </p>

        <div className="mt-4 space-y-2 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">{listing.priceRange}</p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-blue-600" />
            {listing.location}
          </p>
          <p className="flex items-center gap-2">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            {formatRating(listing.averageRating ?? 0)} (
            {listing.reviewCount ?? 0} reviews)
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          className="btn-primary flex-1 justify-center text-sm"
          href={`/providers/${listing.providerId}`}
        >
          View provider
        </Link>
        {phone && (
          <a
            className="btn-secondary text-sm"
            href={whatsappUrl(
              formatPhoneForWhatsapp(phone),
              `Hi, I found your ${listing.title} listing and would like to learn more.`,
            )}
            rel="noreferrer"
            target="_blank"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        )}
      </div>
    </article>
  );
}
