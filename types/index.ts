export type UserRole = "customer" | "provider";

export type ServiceCategory =
  | "plumber"
  | "electrician"
  | "cleaner"
  | "gardener"
  | "handyman"
  | "painter"
  | "carpenter"
  | "other";

export type Coordinates = {
  lat: number;
  lng: number;
};

export type UserProfile = {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  location: string;
  phone: string;
  profileImage?: string;
  whatsapp?: string;
  verified?: boolean;
  createdAt?: number;
  updatedAt?: number;
};

export type ListingFormValues = {
  title: string;
  category: ServiceCategory;
  description: string;
  priceRange: string;
  location: string;
  contactInfo: string;
  latitude: string;
  longitude: string;
};

export type ServiceListing = {
  id: string;
  providerId: string;
  providerName: string;
  providerLocation: string;
  providerPhone: string;
  providerImage?: string;
  providerVerified?: boolean;
  title: string;
  category: ServiceCategory;
  description: string;
  priceRange: string;
  location: string;
  contactInfo: string;
  coordinates?: Coordinates;
  averageRating?: number;
  reviewCount?: number;
  createdAt?: number;
  updatedAt?: number;
};

export type Review = {
  id: string;
  providerId: string;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt?: number;
};

export type ReviewSummary = {
  average: number;
  count: number;
};

export type ReviewFormInput = {
  rating: number;
  comment: string;
};

export type ProviderProfileView = UserProfile & {
  averageRating: number;
  reviewCount: number;
};
