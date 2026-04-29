"use client";

import { FormEvent } from "react";
import { categoryOptions } from "@/lib/utils";
import type { ListingFormValues, ServiceCategory } from "@/types";

type Props = {
  busy?: boolean;
  editing?: boolean;
  form: ListingFormValues;
  onChange: (values: ListingFormValues) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onCancel?: () => void;
};

export default function ListingForm({
  busy = false,
  editing = false,
  form,
  onChange,
  onSubmit,
  onCancel,
}: Props) {
  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Service title
          <input
            required
            value={form.title}
            onChange={(event) =>
              onChange({ ...form, title: event.target.value })
            }
            className="rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500"
            placeholder="Emergency plumbing repairs"
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Category
          <select
            value={form.category}
            onChange={(event) =>
              onChange({
                ...form,
                category: event.target.value as ServiceCategory,
              })
            }
            className="rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500"
          >
            {categoryOptions.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="grid gap-2 text-sm font-semibold text-slate-700">
        Description
        <textarea
          required
          value={form.description}
          onChange={(event) =>
            onChange({ ...form, description: event.target.value })
          }
          className="min-h-28 rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500"
          placeholder="Describe your service, availability, and coverage area."
        />
      </label>

      <div className="grid gap-4 md:grid-cols-3">
        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Price range
          <input
            required
            value={form.priceRange}
            onChange={(event) =>
              onChange({ ...form, priceRange: event.target.value })
            }
            className="rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500"
            placeholder="$50 - $120"
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Location
          <input
            required
            value={form.location}
            onChange={(event) =>
              onChange({ ...form, location: event.target.value })
            }
            className="rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500"
            placeholder="Austin, TX"
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Contact info
          <input
            required
            value={form.contactInfo}
            onChange={(event) =>
              onChange({ ...form, contactInfo: event.target.value })
            }
            className="rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500"
            placeholder="+15551234567"
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Latitude (optional)
          <input
            value={form.latitude}
            onChange={(event) =>
              onChange({ ...form, latitude: event.target.value })
            }
            className="rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500"
            placeholder="30.2672"
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Longitude (optional)
          <input
            value={form.longitude}
            onChange={(event) =>
              onChange({ ...form, longitude: event.target.value })
            }
            className="rounded-2xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500"
            placeholder="-97.7431"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {busy ? "Saving..." : editing ? "Update listing" : "Create listing"}
        </button>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-slate-200 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
