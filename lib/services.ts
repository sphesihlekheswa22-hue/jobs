import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";
import type {
  ListingFormValues,
  Review,
  ReviewFormInput,
  ServiceCategory,
  ServiceListing,
  UserProfile,
  UserRole,
} from "@/types";

const PROFILES = "profiles";
const LISTINGS = "listings";
const REVIEWS = "reviews";

function timestampToMillis(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }

  if (typeof value === "number") {
    return value;
  }

  return Date.now();
}

function mapProfile(uid: string, data: Record<string, unknown>): UserProfile {
  return {
    uid,
    email: String(data.email || ""),
    name: String(data.name || ""),
    role: (data.role === "provider" ? "provider" : "customer") as UserRole,
    location: String(data.location || ""),
    phone: String(data.phone || ""),
    profileImage: String(data.profileImage || ""),
    whatsapp: String(data.whatsapp || ""),
    verified: Boolean(data.verified),
    createdAt: timestampToMillis(data.createdAt),
    updatedAt: timestampToMillis(data.updatedAt),
  };
}

export async function createUserProfile(
  uid: string,
  input: {
    email: string;
    name: string;
    role: UserRole;
    location: string;
    phone: string;
    profileImage?: string;
    verified?: boolean;
  },
) {
  const profile: UserProfile = {
    uid,
    email: input.email,
    name: input.name,
    role: input.role,
    location: input.location,
    phone: input.phone,
    profileImage: input.profileImage || "",
    verified: input.verified ?? false,
    whatsapp: input.phone.replace(/[^\d]/g, ""),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  await setDoc(doc(db, PROFILES, uid), {
    ...profile,
    whatsapp: profile.whatsapp,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return profile;
}

export async function updateUserProfile(
  uid: string,
  input: Partial<
    Pick<UserProfile, "name" | "location" | "phone" | "profileImage">
  >,
) {
  const nextInput: Partial<UserProfile> = { ...input };

  if (input.phone) {
    nextInput.whatsapp = input.phone.replace(/[^\d]/g, "");
  }

  await updateDoc(doc(db, PROFILES, uid), {
    ...nextInput,
    updatedAt: serverTimestamp(),
  });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snapshot = await getDoc(doc(db, PROFILES, uid));

  if (!snapshot.exists()) {
    return null;
  }

  return mapProfile(snapshot.id, snapshot.data());
}

function listingPayload(provider: UserProfile, input: ListingFormValues) {
  const lat = input.latitude ? Number(input.latitude) : undefined;
  const lng = input.longitude ? Number(input.longitude) : undefined;

  return {
    providerId: provider.uid,
    providerName: provider.name,
    providerLocation: provider.location,
    providerPhone: provider.phone,
    providerImage: provider.profileImage || "",
    providerVerified: Boolean(provider.verified),
    title: input.title,
    category: input.category.toLowerCase(),
    description: input.description,
    priceRange: input.priceRange,
    location: input.location,
    contactInfo: input.contactInfo,
    coordinates:
      Number.isFinite(lat) && Number.isFinite(lng)
        ? {
            lat,
            lng,
          }
        : null,
  };
}

export async function createListing(
  provider: UserProfile,
  input: ListingFormValues,
) {
  const payload = {
    ...listingPayload(provider, input),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  return addDoc(collection(db, LISTINGS), payload);
}

export async function updateListing(
  listingId: string,
  provider: UserProfile,
  input: ListingFormValues,
) {
  await updateDoc(doc(db, LISTINGS, listingId), {
    ...listingPayload(provider, input),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteListing(listingId: string) {
  await deleteDoc(doc(db, LISTINGS, listingId));
}

function mapListing(id: string, data: Record<string, unknown>): ServiceListing {
  const coordinates = data.coordinates as
    | { lat?: unknown; lng?: unknown }
    | undefined
    | null;

  return {
    id,
    providerId: String(data.providerId || ""),
    providerName: String(data.providerName || ""),
    providerLocation: String(data.providerLocation || ""),
    providerPhone: String(data.providerPhone || ""),
    providerImage: String(data.providerImage || ""),
    providerVerified: Boolean(data.providerVerified),
    title: String(data.title || ""),
    category: String(data.category || "other") as ServiceCategory,
    description: String(data.description || ""),
    priceRange: String(data.priceRange || ""),
    location: String(data.location || ""),
    contactInfo: String(data.contactInfo || ""),
    coordinates:
      typeof coordinates?.lat === "number" &&
      typeof coordinates?.lng === "number"
        ? { lat: coordinates.lat, lng: coordinates.lng }
        : undefined,
    createdAt: timestampToMillis(data.createdAt),
    updatedAt: timestampToMillis(data.updatedAt),
  };
}

export async function getListings(filters?: {
  category?: string;
  location?: string;
  providerId?: string;
  take?: number;
}): Promise<ServiceListing[]> {
  const constraints = [];

  if (filters?.providerId) {
    constraints.push(where("providerId", "==", filters.providerId));
  }

  if (filters?.category) {
    constraints.push(where("category", "==", filters.category.toLowerCase()));
  }

  constraints.push(orderBy("createdAt", "desc"));

  if (filters?.take) {
    constraints.push(limit(filters.take));
  }

  const snapshot = await getDocs(
    query(collection(db, LISTINGS), ...constraints),
  );
  const normalizedLocation = filters?.location?.trim().toLowerCase();

  return snapshot.docs
    .map((item) => mapListing(item.id, item.data()))
    .filter((listing) => {
      if (!normalizedLocation) {
        return true;
      }

      return listing.location.toLowerCase().includes(normalizedLocation);
    });
}

export function withListingReviewSummaries(
  listings: ServiceListing[],
  sharedReviews?: Review[],
): ServiceListing[] {
  return listings.map((listing) => {
    const reviews = sharedReviews ?? [];
    return {
      ...listing,
      averageRating: getAverageRating(reviews),
      reviewCount: reviews.length,
    };
  });
}

export async function getListing(
  listingId: string,
): Promise<ServiceListing | null> {
  const snapshot = await getDoc(doc(db, LISTINGS, listingId));
  return snapshot.exists() ? mapListing(snapshot.id, snapshot.data()) : null;
}

export async function getListingsByProvider(
  providerId: string,
): Promise<ServiceListing[]> {
  return getListings({ providerId });
}

export const getProviderListings = getListingsByProvider;

export async function getProviderReviews(
  providerId: string,
): Promise<Review[]> {
  const snapshot = await getDocs(
    query(
      collection(db, REVIEWS),
      where("providerId", "==", providerId),
      orderBy("createdAt", "desc"),
    ),
  );

  return snapshot.docs.map((item) => {
    const data = item.data();
    return {
      id: item.id,
      providerId: data.providerId || "",
      customerId: data.customerId || "",
      customerName: data.customerName || "Customer",
      rating: Number(data.rating || 0),
      comment: data.comment || "",
      createdAt: timestampToMillis(data.createdAt),
    };
  });
}

export async function createReview(
  input: ReviewFormInput & {
    providerId: string;
    customerId: string;
    customerName: string;
  },
) {
  return addDoc(collection(db, REVIEWS), {
    providerId: input.providerId,
    customerId: input.customerId,
    customerName: input.customerName,
    rating: input.rating,
    comment: input.comment,
    createdAt: serverTimestamp(),
  });
}

export function getAverageRating(reviews: Review[]) {
  if (!reviews.length) {
    return 0;
  }

  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return Number((total / reviews.length).toFixed(1));
}
