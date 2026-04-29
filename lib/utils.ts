import { clsx, type ClassValue } from "clsx";
import type { ServiceCategory } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  "plumber",
  "electrician",
  "cleaner",
  "gardener",
  "handyman",
  "painter",
  "carpenter",
  "other",
];

export const categoryOptions = SERVICE_CATEGORIES.map((category) => ({
  value: category,
  label: category.charAt(0).toUpperCase() + category.slice(1),
}));

export function formatPhoneForWhatsApp(phone: string) {
  return phone.replace(/[^\d]/g, "");
}

export const formatPhoneForWhatsapp = formatPhoneForWhatsApp;

export function whatsappUrl(phone: string, message: string) {
  return `https://wa.me/${formatPhoneForWhatsApp(phone)}?text=${encodeURIComponent(message)}`;
}

export function formatRating(rating?: number) {
  return typeof rating === "number" && rating > 0 ? rating.toFixed(1) : "New";
}

export function formatDate(value?: number) {
  if (!value) {
    return "Just now";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(value);
}

export function createMapsSearchUrl(location: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
}
