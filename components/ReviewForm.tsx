"use client";

import { FormEvent, useState } from "react";
import { Star } from "lucide-react";
import { createReview } from "@/lib/services";
import { useAuth } from "@/context/AuthContext";

type ReviewFormProps = {
  providerId: string;
  onReviewCreated: () => Promise<void> | void;
};

export function ReviewForm({ providerId, onReviewCreated }: ReviewFormProps) {
  const { user, profile } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!user || !profile) {
      setMessage("Please log in as a customer to leave a review.");
      return;
    }

    if (profile.role !== "customer") {
      setMessage("Only customer accounts can leave reviews.");
      return;
    }

    setSaving(true);
    try {
      await createReview({
        providerId,
        customerId: user.uid,
        customerName: profile.name,
        rating,
        comment,
      });
      setComment("");
      setRating(5);
      setMessage("Review submitted. Thank you!");
      await onReviewCreated();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not submit review.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
      onSubmit={handleSubmit}
    >
      <h2 className="text-xl font-bold text-slate-950">Leave a review</h2>
      <p className="mt-1 text-sm text-slate-600">
        Share your experience to help other local customers choose well.
      </p>

      <div className="mt-5 flex gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            aria-label={`${value} star rating`}
            className="rounded-full p-1"
            key={value}
            onClick={() => setRating(value)}
            type="button"
          >
            <Star
              className={`h-7 w-7 ${value <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
            />
          </button>
        ))}
      </div>

      <textarea
        className="mt-4 min-h-28 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
        onChange={(event) => setComment(event.target.value)}
        placeholder="What went well? Was the provider punctual, professional, and clear?"
        required
        value={comment}
      />

      {message ? (
        <p className="mt-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
          {message}
        </p>
      ) : null}

      <button
        className="btn-primary mt-4 w-full justify-center"
        disabled={saving}
        type="submit"
      >
        {saving ? "Submitting..." : "Submit review"}
      </button>
    </form>
  );
}
