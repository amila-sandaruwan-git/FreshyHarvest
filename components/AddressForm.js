"use client";
// File: components/AddressForm.js
// Purpose: UI component: AddressForm.
// What this code does: Reusable UI component used by pages/layouts for AddressForm functionality.

import { useEffect, useMemo, useState } from "react";
import { sriLankaDistricts } from "@/lib/sriLankaDistricts";
import { createClient } from "@/lib/supabase/client";

const EMPTY = { label: "Home", line1: "", line2: "", city: "", district: "", postal: "", phone: "" };

export function normalizeAddress(a) {
  const src = a && typeof a === "object" ? a : {};
  return {
    id: src.id || null,
    label: String(src.label || "Home").trim() || "Home",
    line1: String(src.line1 || "").trim(),
    line2: String(src.line2 || "").trim(),
    city: String(src.city || "").trim(),
    district: String(src.district || "").trim(),
    postal: String(src.postal || src.postal_code || "").trim(),
    phone: String(src.phone || "").trim(),
  };
}

export function validateAddress(a) {
  const addr = normalizeAddress(a);
  const errors = {};
  if (!addr.line1) errors.line1 = "Street address is required.";
  if (!addr.city) errors.city = "City / town is required.";
  if (!addr.district) errors.district = "District is required.";
  else if (!sriLankaDistricts.includes(addr.district)) errors.district = "Select a valid district.";
  if (!addr.phone) errors.phone = "Phone number is required.";
  else if (!/^0\d{9}$/.test(addr.phone)) errors.phone = "Enter a valid 10-digit phone number starting with 0.";
  if (addr.postal && !/^\d{5}$/.test(addr.postal)) errors.postal = "Postal code must be 5 digits.";
  return { ok: Object.keys(errors).length === 0, errors, address: addr };
}

function AddressFields({ value, onChange, errors }) {
  const districts = useMemo(() => sriLankaDistricts, []);
  const field = "w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20";
  const labelCls = "block text-sm font-medium text-ink mb-1";
  const set = (k, v) => onChange({ ...value, [k]: v });
  return (
    <div className="space-y-4">
      <div>
        <label className={labelCls}>Label</label>
        <input className={field} value={value.label || ""} onChange={(e) => set("label", e.target.value)} placeholder="Home, Office..." />
      </div>
      <div>
        <label className={labelCls}>Address line 1 *</label>
        <input className={field} value={value.line1} onChange={(e) => set("line1", e.target.value)} placeholder="House no, street" />
        {errors.line1 && <p className="text-xs text-red-600 mt-1">{errors.line1}</p>}
      </div>
      <div>
        <label className={labelCls}>Address line 2</label>
        <input className={field} value={value.line2} onChange={(e) => set("line2", e.target.value)} placeholder="Apartment, landmark (optional)" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>City / Town *</label>
          <input className={field} value={value.city} onChange={(e) => set("city", e.target.value)} placeholder="City" />
          {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
        </div>
        <div>
          <label className={labelCls}>District *</label>
          <select className={field} value={value.district} onChange={(e) => set("district", e.target.value)}>
            <option value="">Select district</option>
            {districts.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          {errors.district && <p className="text-xs text-red-600 mt-1">{errors.district}</p>}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Postal code</label>
          <input className={field} value={value.postal} onChange={(e) => set("postal", e.target.value)} placeholder="e.g. 10100" inputMode="numeric" />
          {errors.postal && <p className="text-xs text-red-600 mt-1">{errors.postal}</p>}
        </div>
        <div>
          <label className={labelCls}>Phone number *</label>
          <input className={field} value={value.phone} onChange={(e) => set("phone", e.target.value)} placeholder="07XXXXXXXX" inputMode="tel" />
          {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
        </div>
      </div>
    </div>
  );
}

export default function AddressForm({ initialValue, onSubmit, submitLabel = "Continue", busy = false, userId }) {
  const supabase = createClient();
  const [saved, setSaved] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(!!userId);
  const [selectedId, setSelectedId] = useState(initialValue?.id || null);
  const [mode, setMode] = useState("loading"); // loading | pick | new | edit
  const [draft, setDraft] = useState({ ...EMPTY, ...normalizeAddress(initialValue) });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!userId) {
        setMode("new");
        setLoadingSaved(false);
        return;
      }
      setLoadingSaved(true);
      const { data } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_id", userId)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });
      if (cancelled) return;
      const list = (data || []).map((a) => normalizeAddress({ ...a, postal: a.postal_code ?? a.postal }));
      setSaved(list);
      if (list.length > 0) {
        const preferred = list.find((a) => a.id === selectedId) || list[0];
        setSelectedId(preferred.id);
        setDraft(preferred);
        setMode("pick");
      } else {
        setMode("new");
      }
      setLoadingSaved(false);
    }
    load();
    return () => { cancelled = true; };
  }, [userId, supabase]); // eslint-disable-line react-hooks/exhaustive-deps

  async function saveAddressAndContinue() {
    const result = validateAddress(draft);
    setErrors(result.errors);
    if (!result.ok) return;

    if (!userId) {
      onSubmit?.(result.address);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        user_id: userId,
        label: result.address.label || "Home",
        line1: result.address.line1,
        line2: result.address.line2 || null,
        city: result.address.city,
        district: result.address.district,
        postal_code: result.address.postal || null,
        phone: result.address.phone,
        is_default: saved.length === 0,
      };

      let savedRow;
      if (mode === "edit" && draft.id) {
        const { data, error } = await supabase.from("addresses").update(payload).eq("id", draft.id).eq("user_id", userId).select().single();
        if (error) throw error;
        savedRow = data;
        setSaved((prev) => prev.map((a) => (a.id === savedRow.id ? normalizeAddress({ ...savedRow, postal: savedRow.postal_code }) : a)));
      } else {
        const { data, error } = await supabase.from("addresses").insert(payload).select().single();
        if (error) throw error;
        savedRow = data;
        setSaved((prev) => [normalizeAddress({ ...savedRow, postal: savedRow.postal_code }), ...prev]);
      }

      const normalized = normalizeAddress({ ...savedRow, postal: savedRow.postal_code });
      setSelectedId(normalized.id);
      setMode("pick");
      onSubmit?.(normalized);
    } finally {
      setSaving(false);
    }
  }

  function continueWithSelected() {
    const addr = saved.find((a) => a.id === selectedId);
    if (!addr) return;
    const result = validateAddress(addr);
    setErrors(result.errors);
    if (!result.ok) {
      setDraft(addr);
      setMode("edit");
      return;
    }
    onSubmit?.(result.address);
  }

  if (loadingSaved || mode === "loading") {
    return <p className="text-sm text-muted">Loading saved addresses...</p>;
  }

  if (mode === "pick" && saved.length > 0) {
    return (
      <div className="space-y-4">
        <div className="space-y-3">
          {saved.map((a) => (
            <label key={a.id} className={`block rounded-xl border p-4 cursor-pointer transition ${selectedId === a.id ? "border-leaf bg-leaf/5 ring-2 ring-leaf/20" : "border-line hover:border-leaf/40"}`}>
              <div className="flex items-start gap-3">
                <input type="radio" name="saved-address" checked={selectedId === a.id} onChange={() => { setSelectedId(a.id); setDraft(a); }} className="mt-1 h-4 w-4 accent-leaf" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-ink">{a.label || "Address"}</p>
                    {a.is_default && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700">Default</span>}
                  </div>
                  <p className="text-sm text-muted mt-1">{a.line1}{a.line2 ? `, ${a.line2}` : ""}</p>
                  <p className="text-sm text-muted">{a.city}, {a.district}{a.postal ? ` ${a.postal}` : ""}</p>
                  <p className="text-sm text-muted">📞 {a.phone}</p>
                </div>
                <button type="button" onClick={(e) => { e.preventDefault(); setDraft(a); setErrors({}); setMode("edit"); }} className="text-sm font-medium text-leaf hover:underline">Edit</button>
              </div>
            </label>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <button type="button" onClick={continueWithSelected} disabled={busy || !selectedId} className="flex-1 rounded-xl bg-leaf px-4 py-3 font-semibold text-on-leaf hover:bg-leaf-strong disabled:opacity-60">
            {busy ? "Please wait..." : submitLabel}
          </button>
          <button type="button" onClick={() => { setDraft({ ...EMPTY }); setErrors({}); setMode("new"); }} className="rounded-xl border border-line px-4 py-3 font-semibold text-ink hover:border-leaf">
            + Add new address
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {saved.length > 0 && (
        <button type="button" onClick={() => { setMode("pick"); setErrors({}); }} className="text-sm font-medium text-leaf hover:underline">
          ← Back to saved addresses
        </button>
      )}
      <AddressFields value={draft} onChange={(v) => { setDraft(v); if (Object.keys(errors).length) setErrors(validateAddress(v).errors); }} errors={errors} />
      <button type="button" onClick={saveAddressAndContinue} disabled={busy || saving} className="w-full rounded-xl bg-leaf px-4 py-3 font-semibold text-on-leaf hover:bg-leaf-strong disabled:opacity-60">
        {saving ? "Saving..." : busy ? "Please wait..." : (userId ? "Save & continue" : submitLabel)}
      </button>
    </div>
  );
}
