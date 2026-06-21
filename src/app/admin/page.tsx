"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { resortAmenities, resortCategories, useResorts } from "@/hooks/useResorts";
import type { Resort, ResortCategory } from "@/types/resort";

type ResortFormState = Omit<Resort, "id" | "createdAt">;
type ResortErrors = Partial<Record<"name" | "country" | "region" | "pricePerNight" | "description" | "imageUrl", string>>;

const emptyForm: ResortFormState = {
  name: "",
  country: "",
  countrySlug: "",
  region: "",
  category: "Beach",
  stars: 5,
  pricePerNight: 300,
  description: "",
  highlights: [""],
  amenities: ["Pool", "Restaurant", "Free WiFi"],
  imageUrl: "",
  beachfront: false,
  allInclusive: false,
  familyFriendly: true,
  adultsOnly: false,
};

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function toFormState(resort: Resort): ResortFormState {
  return {
    name: resort.name,
    country: resort.country,
    countrySlug: resort.countrySlug,
    region: resort.region,
    category: resort.category,
    stars: resort.stars,
    pricePerNight: resort.pricePerNight,
    description: resort.description,
    highlights: resort.highlights.length > 0 ? resort.highlights : [""],
    amenities: resort.amenities,
    imageUrl: resort.imageUrl,
    beachfront: resort.beachfront,
    allInclusive: resort.allInclusive,
    familyFriendly: resort.familyFriendly,
    adultsOnly: resort.adultsOnly,
  };
}

function validateForm(form: ResortFormState): ResortErrors {
  const errors: ResortErrors = {};

  if (!form.name.trim()) errors.name = "Resort name is required";
  if (!form.country.trim()) errors.country = "Country is required";
  if (!form.region.trim()) errors.region = "Region is required";
  if (!Number.isFinite(form.pricePerNight) || form.pricePerNight <= 0) errors.pricePerNight = "Enter a valid nightly price";
  if (!form.description.trim()) errors.description = "Description is required";
  if (!form.imageUrl.trim()) errors.imageUrl = "Image URL is required";

  return errors;
}

function ToggleSwitch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-center justify-between gap-3 rounded-3xl border px-4 py-3 text-sm font-semibold transition ${
        checked ? "border-[#20C997] bg-[#20C997]/15 text-[#2D2D2D]" : "border-[#DDD] bg-white text-[#666]"
      }`}
    >
      {label}
      <span className={`h-6 w-11 rounded-full p-1 transition ${checked ? "bg-[#20C997]" : "bg-[#DDD]"}`}>
        <span className={`block h-4 w-4 rounded-full bg-white transition ${checked ? "translate-x-5" : ""}`} />
      </span>
    </button>
  );
}

function ResortForm({
  editingResort,
  onCancel,
  onSave,
}: {
  editingResort: Resort | null;
  onCancel: () => void;
  onSave: (data: ResortFormState) => void;
}) {
  const [form, setForm] = useState<ResortFormState>(() => (editingResort ? toFormState(editingResort) : emptyForm));
  const [errors, setErrors] = useState<ResortErrors>({});
  const [countrySlugEdited, setCountrySlugEdited] = useState(Boolean(editingResort));

  function updateField<Key extends keyof ResortFormState>(key: Key, value: ResortFormState[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleCountryChange(country: string) {
    setForm((current) => ({
      ...current,
      country,
      countrySlug: countrySlugEdited ? current.countrySlug : slugify(country),
    }));
  }

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateForm(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    onSave({
      ...form,
      countrySlug: form.countrySlug.trim() || slugify(form.country),
      highlights: form.highlights.map((highlight) => highlight.trim()).filter(Boolean).slice(0, 5),
    });
  }

  return (
    <section className="mt-6 rounded-4xl border border-[#DDD] bg-white/90 p-6 shadow-2xl shadow-[#FF6B6B]/15">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#FF6B6B]">{editingResort ? "Edit resort" : "Add resort"}</p>
          <h2 className="mt-2 text-3xl font-semibold text-[#2D2D2D]">{editingResort ? editingResort.name : "New resort listing"}</h2>
        </div>
        <button type="button" onClick={onCancel} className="rounded-full border border-[#DDD] bg-white p-3 text-[#2D2D2D]">
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={submitForm} className="mt-6 grid gap-5">
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-[#2D2D2D]">
            Resort name
            <input value={form.name} onChange={(event) => updateField("name", event.target.value)} className="rounded-3xl border border-[#DDD] bg-white px-4 py-3 outline-none focus:border-[#FF6B6B]" />
            {errors.name ? <span className="text-xs text-red-500">{errors.name}</span> : null}
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#2D2D2D]">
            Country
            <input value={form.country} onChange={(event) => handleCountryChange(event.target.value)} className="rounded-3xl border border-[#DDD] bg-white px-4 py-3 outline-none focus:border-[#FF6B6B]" />
            {errors.country ? <span className="text-xs text-red-500">{errors.country}</span> : null}
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#2D2D2D]">
            Country slug
            <input
              value={form.countrySlug}
              onChange={(event) => {
                setCountrySlugEdited(true);
                updateField("countrySlug", slugify(event.target.value));
              }}
              className="rounded-3xl border border-[#DDD] bg-white px-4 py-3 outline-none focus:border-[#FF6B6B]"
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#2D2D2D]">
            Region
            <input value={form.region} onChange={(event) => updateField("region", event.target.value)} className="rounded-3xl border border-[#DDD] bg-white px-4 py-3 outline-none focus:border-[#FF6B6B]" />
            {errors.region ? <span className="text-xs text-red-500">{errors.region}</span> : null}
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#2D2D2D]">
            Category
            <select value={form.category} onChange={(event) => updateField("category", event.target.value as ResortCategory)} className="rounded-3xl border border-[#DDD] bg-white px-4 py-3 outline-none focus:border-[#FF6B6B]">
              {resortCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#2D2D2D]">
            Price per night USD
            <input type="number" min="1" value={form.pricePerNight} onChange={(event) => updateField("pricePerNight", Number(event.target.value))} className="rounded-3xl border border-[#DDD] bg-white px-4 py-3 outline-none focus:border-[#FF6B6B]" />
            {errors.pricePerNight ? <span className="text-xs text-red-500">{errors.pricePerNight}</span> : null}
          </label>
        </div>

        <div className="grid gap-3">
          <p className="text-sm font-semibold text-[#2D2D2D]">Stars</p>
          <div className="flex flex-wrap gap-3">
            {([3, 4, 5] as const).map((stars) => (
              <button key={stars} type="button" onClick={() => updateField("stars", stars)} className={`rounded-full border px-5 py-3 font-semibold ${form.stars === stars ? "border-[#FFD93D] bg-[#FFD93D]/25" : "border-[#DDD] bg-white"}`}>
                {"★".repeat(stars)}
              </button>
            ))}
          </div>
        </div>

        <label className="grid gap-2 text-sm font-semibold text-[#2D2D2D]">
          Description
          <textarea value={form.description} onChange={(event) => updateField("description", event.target.value)} rows={4} className="rounded-3xl border border-[#DDD] bg-white px-4 py-3 outline-none focus:border-[#FF6B6B]" />
          {errors.description ? <span className="text-xs text-red-500">{errors.description}</span> : null}
        </label>

        <div className="grid gap-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-[#2D2D2D]">Highlights</p>
            <button type="button" disabled={form.highlights.length >= 5} onClick={() => updateField("highlights", [...form.highlights, ""])} className="rounded-full border border-[#DDD] px-4 py-2 text-sm font-semibold disabled:opacity-40">
              Add highlight
            </button>
          </div>
          {form.highlights.map((highlight, index) => (
            <div key={String(index)} className="flex gap-2">
              <input
                value={highlight}
                onChange={(event) => updateField("highlights", form.highlights.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)))}
                className="min-w-0 flex-1 rounded-3xl border border-[#DDD] bg-white px-4 py-3 outline-none focus:border-[#FF6B6B]"
              />
              <button type="button" onClick={() => updateField("highlights", form.highlights.filter((_, itemIndex) => itemIndex !== index))} className="rounded-full border border-[#DDD] px-4 font-semibold">
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="grid gap-3">
          <p className="text-sm font-semibold text-[#2D2D2D]">Amenities</p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {resortAmenities.map((amenity) => (
              <label key={amenity} className="flex items-center gap-3 rounded-3xl border border-[#DDD] bg-white px-4 py-3 text-sm text-[#2D2D2D]">
                <input
                  type="checkbox"
                  checked={form.amenities.includes(amenity)}
                  onChange={(event) => {
                    updateField("amenities", event.target.checked ? [...form.amenities, amenity] : form.amenities.filter((item) => item !== amenity));
                  }}
                />
                {amenity}
              </label>
            ))}
          </div>
        </div>

        <label className="grid gap-2 text-sm font-semibold text-[#2D2D2D]">
          Image URL
          <input value={form.imageUrl} onChange={(event) => updateField("imageUrl", event.target.value)} className="rounded-3xl border border-[#DDD] bg-white px-4 py-3 outline-none focus:border-[#FF6B6B]" />
          {errors.imageUrl ? <span className="text-xs text-red-500">{errors.imageUrl}</span> : null}
          {form.imageUrl ? <img src={form.imageUrl} alt="Resort preview" className="mt-2 h-44 w-full rounded-3xl object-cover" /> : null}
        </label>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <ToggleSwitch label="Beachfront" checked={form.beachfront} onChange={(checked) => updateField("beachfront", checked)} />
          <ToggleSwitch label="All Inclusive" checked={form.allInclusive} onChange={(checked) => updateField("allInclusive", checked)} />
          <ToggleSwitch label="Family Friendly" checked={form.familyFriendly} onChange={(checked) => updateField("familyFriendly", checked)} />
          <ToggleSwitch label="Adults Only" checked={form.adultsOnly} onChange={(checked) => updateField("adultsOnly", checked)} />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" className="rounded-full bg-[#20C997] px-6 py-4 font-semibold text-white">
            Save resort
          </button>
          <button type="button" onClick={onCancel} className="rounded-full border border-[#DDD] bg-white px-6 py-4 font-semibold text-[#2D2D2D]">
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const { resorts, addResort, updateResort, deleteResort } = useResorts();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingResort, setEditingResort] = useState<Resort | null>(null);
  const [toast, setToast] = useState("");

  function showSavedToast() {
    setToast("Saved ✓");
    window.setTimeout(() => setToast(""), 2000);
  }

  const sortedResorts = useMemo(() => [...resorts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [resorts]);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/auth/login");
      return;
    }
    if (user.role !== "admin") {
      router.replace("/?error=unauthorized");
    }
  }, [loading, router, user]);

  if (loading || !user || user.role !== "admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFFBF5] px-5 text-[#2D2D2D]">
        <section className="w-full max-w-md rounded-4xl border border-[#DDD] bg-white/90 p-8 text-center shadow-2xl shadow-[#FF6B6B]/15">
          <p className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FF6B6B] font-semibold text-white">TA</p>
          <div className="mx-auto mt-6 h-12 w-12 animate-spin rounded-full border-4 border-[#FF6B6B]/20 border-t-[#FF6B6B]" />
          <p className="mt-5 font-semibold">{loading ? "Checking admin access..." : "Redirecting..."}</p>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFFBF5] px-5 py-8 text-[#2D2D2D] sm:px-8 lg:px-10">
      {toast ? <div className="fixed right-5 top-20 z-[60] rounded-full bg-[#20C997] px-5 py-3 font-semibold text-white shadow-lg">{toast}</div> : null}
      <section className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 rounded-4xl border border-[#DDD] bg-white/85 p-6 shadow-xl shadow-[#FF6B6B]/10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#FF6B6B]">Traveler Atlas — Admin</p>
            <h1 className="mt-2 text-4xl font-semibold">Resort database</h1>
            <p className="mt-2 text-sm text-[#666]">Hello, {user.firstName}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-[#FFD93D]/25 px-4 py-2 text-sm font-semibold">{resorts.length} resorts</span>
            <button
              type="button"
              onClick={signOut}
              className="rounded-full border border-[#DDD] bg-white px-5 py-3 font-semibold"
            >
              Sign out
            </button>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => {
              setEditingResort(null);
              setIsFormOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#FF6B6B] px-6 py-4 font-semibold text-white"
          >
            <Plus className="h-5 w-5" />
            Add new resort
          </button>
        </div>

        {isFormOpen ? (
          <ResortForm
            editingResort={editingResort}
            onCancel={() => {
              setIsFormOpen(false);
              setEditingResort(null);
            }}
            onSave={(data) => {
              if (editingResort) {
                updateResort(editingResort.id, data);
              } else {
                addResort(data);
              }
              setIsFormOpen(false);
              setEditingResort(null);
              showSavedToast();
            }}
          />
        ) : null}

        <section className="mt-6 overflow-hidden rounded-4xl border border-[#DDD] bg-white/90 shadow-xl shadow-[#FF6B6B]/10">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead className="bg-[#FF6B6B]/10 text-xs uppercase tracking-[0.2em] text-[#666]">
                <tr>
                  <th className="px-5 py-4">Name</th>
                  <th className="px-5 py-4">Country</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Stars</th>
                  <th className="px-5 py-4">Price/night</th>
                  <th className="px-5 py-4">Created</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedResorts.map((resort) => (
                  <tr key={resort.id} className="border-t border-[#EEE]">
                    <td className="px-5 py-4 font-semibold">{resort.name}</td>
                    <td className="px-5 py-4 text-[#666]">{resort.country}</td>
                    <td className="px-5 py-4">{resort.category}</td>
                    <td className="px-5 py-4 text-[#FFD93D]">{"★".repeat(resort.stars)}</td>
                    <td className="px-5 py-4 font-semibold text-[#FF6B6B]">USD {resort.pricePerNight}</td>
                    <td className="px-5 py-4 text-sm text-[#999]">{new Date(resort.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingResort(resort);
                            setIsFormOpen(true);
                          }}
                          className="rounded-full border border-[#DDD] bg-white p-3 text-[#2D2D2D]"
                          aria-label={`Edit ${resort.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete ${resort.name}?`)) {
                              deleteResort(resort.id);
                            }
                          }}
                          className="rounded-full border border-[#DDD] bg-white p-3 text-red-500"
                          aria-label={`Delete ${resort.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  );
}
