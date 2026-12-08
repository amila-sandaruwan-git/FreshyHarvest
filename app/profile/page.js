"use client";
// File: app/profile/page.js
// Purpose: User profile page.
// What this code does: Renders the profile page UI and handles its data/loading/interaction logic.
// app/profile/page.js

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { sriLankaDistricts } from "@/lib/sriLankaDistricts";

export default function ProfilePage() {
  const { user, profile, refreshProfile, loading: authLoading } = useAuth();
  const supabase = createClient();
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [addresses, setAddresses] = useState([]);
  const [addrLoading, setAddrLoading] = useState(false);
  const [addrEditing, setAddrEditing] = useState(null); // null | "new" | addressId
  const [addrDraft, setAddrDraft] = useState({ label: "Home", line1: "", line2: "", city: "", district: "", postal_code: "", phone: "" });
  const [addrSaving, setAddrSaving] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    about: "",
    address: "",
    avatar_url: "",
    banner_url: "",
    facebook: "",
    instagram: "",
    whatsapp: "",
  });

  const avatarInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      setAddrLoading(true);
      const { data } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });
      if (!cancelled) {
        setAddresses(data || []);
        setAddrLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user, supabase]);

  const handleStartEdit = () => {
    setForm({
      full_name: profile?.full_name || "",
      phone: profile?.phone || "",
      about: profile?.about || "",
      address: profile?.address || "",
      avatar_url: profile?.avatar_url || "",
      banner_url: profile?.banner_url || "",
      facebook: profile?.social_links?.facebook || "",
      instagram: profile?.social_links?.instagram || "",
      whatsapp: profile?.social_links?.whatsapp || "",
    });
    setIsEditing(true);
    setError("");
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center text-muted">Loading...</div>;
  if (!user) return null;

  const updateForm = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleImageUpload = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}-${type}-${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("profiles")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from("profiles").getPublicUrl(filePath);

      if (type === "avatar") updateForm("avatar_url", publicUrl);
      if (type === "banner") updateForm("banner_url", publicUrl);
    } catch (err) {
      setError(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");

    const updates = {
      full_name: form.full_name,
      phone: form.phone,
      about: form.about,
      address: form.address,
      avatar_url: form.avatar_url,
      banner_url: form.banner_url,
      social_links: {
        facebook: form.facebook,
        instagram: form.instagram,
        whatsapp: form.whatsapp,
      },
    };

    const { error: updateError } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", user.id);

    if (updateError) {
      setError(updateError.message);
      setSaving(false);
    } else {
      await refreshProfile();
      setIsEditing(false);
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError("");
  };

  const openNewAddress = () => {
    setAddrDraft({ label: "Home", line1: "", line2: "", city: "", district: "", postal_code: "", phone: displayData.phone || "" });
    setAddrEditing("new");
  };
  const openEditAddress = (a) => {
    setAddrDraft({
      label: a.label || "Home",
      line1: a.line1 || "",
      line2: a.line2 || "",
      city: a.city || "",
      district: a.district || "",
      postal_code: a.postal_code || a.postal || "",
      phone: a.phone || "",
    });
    setAddrEditing(a.id);
  };
  const saveAddress = async () => {
    if (!user) return;
    if (!addrDraft.line1.trim() || !addrDraft.city.trim() || !addrDraft.district.trim() || !/^0\d{9}$/.test((addrDraft.phone || "").trim())) {
      setError("Please fill address line 1, city, district and a valid 10-digit phone number.");
      return;
    }
    setAddrSaving(true);
    setError("");
    const payload = {
      user_id: user.id,
      label: addrDraft.label?.trim() || "Home",
      line1: addrDraft.line1.trim(),
      line2: addrDraft.line2?.trim() || null,
      city: addrDraft.city.trim(),
      district: addrDraft.district.trim(),
      postal_code: addrDraft.postal_code?.trim() || null,
      phone: addrDraft.phone.trim(),
      is_default: addresses.length === 0,
    };
    try {
      if (addrEditing === "new") {
        const { data, error } = await supabase.from("addresses").insert(payload).select().single();
        if (error) throw error;
        setAddresses((prev) => [data, ...prev]);
      } else {
        const { data, error } = await supabase.from("addresses").update(payload).eq("id", addrEditing).eq("user_id", user.id).select().single();
        if (error) throw error;
        setAddresses((prev) => prev.map((a) => (a.id === data.id ? data : a)));
      }
      setAddrEditing(null);
    } catch (e) {
      setError(e.message || "Failed to save address.");
    } finally {
      setAddrSaving(false);
    }
  };
  const deleteAddress = async (id) => {
    if (!confirm("Delete this address?")) return;
    await supabase.from("addresses").delete().eq("id", id).eq("user_id", user.id);
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };
  const setDefaultAddress = async (id) => {
    if (!user) return;
    await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
    await supabase.from("addresses").update({ is_default: true }).eq("id", id).eq("user_id", user.id);
    setAddresses((prev) => prev.map((a) => ({ ...a, is_default: a.id === id })));
  };

  const displayData = isEditing ? form : {
    full_name: profile?.full_name || "",
    phone: profile?.phone || "",
    about: profile?.about || "",
    address: profile?.address || "",
    avatar_url: profile?.avatar_url || "",
    banner_url: profile?.banner_url || "",
    facebook: profile?.social_links?.facebook || "",
    instagram: profile?.social_links?.instagram || "",
    whatsapp: profile?.social_links?.whatsapp || "",
  };

  return (
    <div className="min-h-screen bg-paper pb-20">
      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">Account</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              My Profile
            </h1>
            <p className="mt-2 text-sm text-muted">Manage your personal details, contact info, and saved addresses.</p>
          </div>
          {!isEditing ? (
            <button
              onClick={handleStartEdit}
              className="inline-flex items-center justify-center rounded-xl bg-[#163a24] px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0f2d1b]"
            >
              Edit Profile
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={handleCancel}
                disabled={saving}
                className="inline-flex items-center justify-center rounded-xl border border-line bg-surface px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-[#163a24] hover:bg-paper disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || uploading}
                className="inline-flex items-center justify-center rounded-xl bg-[#163a24] px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0f2d1b] disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-200">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
          <div className="relative h-48 w-full bg-tint sm:h-64">
            {displayData.banner_url ? (
              <img src={displayData.banner_url} alt="Banner" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full bg-tint flex items-center justify-center text-muted">
                No banner image
              </div>
            )}

            {isEditing && (
              <>
                <button
                  onClick={() => bannerInputRef.current?.click()}
                  className="absolute right-4 top-4 rounded-xl bg-black/55 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur hover:bg-black/70 transition"
                >
                  {uploading ? "Uploading..." : "Change Banner"}
                </button>
                <input type="file" accept="image/*" ref={bannerInputRef} onChange={(e) => handleImageUpload(e, "banner")} className="hidden" />
              </>
            )}
          </div>

          <div className="relative px-6 pb-8 sm:px-10">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6 -mt-16 sm:-mt-20">
              <div className="relative">
                <div className="h-32 w-32 overflow-hidden rounded-full border-4 border-surface bg-paper shadow-sm">
                  {displayData.avatar_url ? (
                    <img src={displayData.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-4xl text-muted">
                      👤
                    </div>
                  )}
                </div>
                {isEditing && (
                  <button
                    onClick={() => avatarInputRef.current?.click()}
                    className="absolute bottom-0 right-0 rounded-full bg-leaf p-2 text-on-leaf shadow-md hover:bg-leaf-strong transition"
                    aria-label="Change Avatar"
                  >
                    ✎
                  </button>
                )}
                <input type="file" accept="image/*" ref={avatarInputRef} onChange={(e) => handleImageUpload(e, "avatar")} className="hidden" />
              </div>

              <div className="flex-1 pb-2 sm:pb-4">
                {isEditing ? (
                  <input
                    type="text"
                    value={form.full_name}
                    onChange={(e) => updateForm("full_name", e.target.value)}
                    className="w-full max-w-md rounded-xl border border-line bg-paper px-4 py-3 text-2xl font-display font-bold text-ink focus:outline-none focus:border-[#163a24] focus:ring-2 focus:ring-[#163a24]/10"
                    placeholder="Your Name"
                  />
                ) : (
                  <h2 className="font-display text-3xl font-bold text-ink">
                    {displayData.full_name || "Anonymous User"}
                  </h2>
                )}
                {/* ✅ Changed: use status for Verified badge */}
                <p className="mt-1 text-sm font-medium capitalize text-leaf">
                  {profile?.role || "Member"} {profile?.status === "active" && profile?.role === "farmer" && "· Verified"}
                </p>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-ink mb-2">About Me</h3>
                  {isEditing ? (
                    <textarea
                      value={form.about}
                      onChange={(e) => updateForm("about", e.target.value)}
                      rows={4}
                      className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink focus:outline-none focus:border-[#163a24] focus:ring-2 focus:ring-[#163a24]/10 resize-none"
                      placeholder="Tell us a little about yourself..."
                    />
                  ) : (
                    <p className="text-sm leading-relaxed text-muted">
                      {displayData.about || "No description added yet."}
                    </p>
                  )}
                </div>

                <div className="pt-6 border-t border-line space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-ink mb-2">Phone Number</h3>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => updateForm("phone", e.target.value)}
                        className="w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-[#163a24] focus:ring-2 focus:ring-[#163a24]/10"
                        placeholder="0771234567"
                      />
                    ) : (
                      <p className="text-sm text-muted">{displayData.phone || "Not provided"}</p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-ink mb-2">Address</h3>
                    {isEditing ? (
                      <input
                        type="text"
                        value={form.address}
                        onChange={(e) => updateForm("address", e.target.value)}
                        className="w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-[#163a24] focus:ring-2 focus:ring-[#163a24]/10"
                        placeholder="City, District"
                      />
                    ) : (
                      <p className="text-sm text-muted">{displayData.address || "Not provided"}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-ink mb-4">Social Media Links</h3>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-paper border border-line flex items-center justify-center text-sm">f</div>
                      {isEditing ? (
                        <input
                          type="url"
                          value={form.facebook}
                          onChange={(e) => updateForm("facebook", e.target.value)}
                          className="flex-1 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-[#163a24] focus:ring-2 focus:ring-[#163a24]/10"
                          placeholder="https://facebook.com/username"
                        />
                      ) : displayData.facebook ? (
                        <a href={displayData.facebook} target="_blank" rel="noreferrer" className="flex-1 text-sm text-leaf hover:underline truncate">
                          {displayData.facebook.replace('https://', '')}
                        </a>
                      ) : (
                        <span className="flex-1 text-sm text-muted">Not linked</span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-paper border border-line flex items-center justify-center text-sm">ig</div>
                      {isEditing ? (
                        <input
                          type="url"
                          value={form.instagram}
                          onChange={(e) => updateForm("instagram", e.target.value)}
                          className="flex-1 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-[#163a24] focus:ring-2 focus:ring-[#163a24]/10"
                          placeholder="https://instagram.com/username"
                        />
                      ) : displayData.instagram ? (
                        <a href={displayData.instagram} target="_blank" rel="noreferrer" className="flex-1 text-sm text-leaf hover:underline truncate">
                          {displayData.instagram.replace('https://', '')}
                        </a>
                      ) : (
                        <span className="flex-1 text-sm text-muted">Not linked</span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-paper border border-line flex items-center justify-center text-sm">wa</div>
                      {isEditing ? (
                        <input
                          type="text"
                          value={form.whatsapp}
                          onChange={(e) => updateForm("whatsapp", e.target.value)}
                          className="flex-1 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-[#163a24] focus:ring-2 focus:ring-[#163a24]/10"
                          placeholder="+94 77 123 4567"
                        />
                      ) : displayData.whatsapp ? (
                        <a href={`https://wa.me/${displayData.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="flex-1 text-sm text-leaf hover:underline">
                          {displayData.whatsapp}
                        </a>
                      ) : (
                        <span className="flex-1 text-sm text-muted">Not linked</span>
                      )}
                    </div>
                  </div>
                </div>

                {!isEditing && (
                  <div className="pt-6 border-t border-line">
                    <h3 className="text-sm font-semibold text-ink mb-3">Account Security</h3>
                    <Link href="/reset-password" className="inline-flex items-center text-sm font-medium text-leaf hover:underline">
                      Change Password →
                    </Link>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-ink">My Addresses</h2>
              <p className="text-sm text-muted mt-1">Save delivery addresses for faster checkout.</p>
            </div>
            {!addrEditing && (
              <button type="button" onClick={openNewAddress} className="rounded-lg bg-leaf px-4 py-2 text-sm font-semibold text-on-leaf hover:bg-leaf-strong">
                + Add address
              </button>
            )}
          </div>

          {addrLoading ? (
            <p className="text-sm text-muted">Loading addresses...</p>
          ) : addresses.length === 0 && !addrEditing ? (
            <p className="text-sm text-muted">No saved addresses yet. Add one for faster checkout.</p>
          ) : (
            <div className="space-y-3">
              {addresses.map((a) => (
                <div key={a.id} className="rounded-xl border border-line p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-ink">{a.label || "Address"}</p>
                        {a.is_default && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700">Default</span>}
                      </div>
                      <p className="text-sm text-muted mt-1">{a.line1}{a.line2 ? `, ${a.line2}` : ""}</p>
                      <p className="text-sm text-muted">{a.city}, {a.district}{a.postal_code ? ` ${a.postal_code}` : ""}</p>
                      <p className="text-sm text-muted">📞 {a.phone}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <button type="button" onClick={() => openEditAddress(a)} className="text-sm font-medium text-leaf hover:underline">Edit</button>
                      {!a.is_default && <button type="button" onClick={() => setDefaultAddress(a.id)} className="text-xs text-muted hover:text-ink">Set default</button>}
                      <button type="button" onClick={() => deleteAddress(a.id)} className="text-xs text-red-600 hover:underline">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {addrEditing && (
            <div className="mt-4 rounded-xl border border-line bg-paper p-4 space-y-4">
              <p className="font-semibold text-ink">{addrEditing === "new" ? "Add address" : "Edit address"}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">Label</label>
                  <input value={addrDraft.label} onChange={(e) => setAddrDraft((p) => ({ ...p, label: e.target.value }))} className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm" placeholder="Home" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">Phone *</label>
                  <input value={addrDraft.phone} onChange={(e) => setAddrDraft((p) => ({ ...p, phone: e.target.value }))} className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm" placeholder="07XXXXXXXX" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-ink mb-1">Address line 1 *</label>
                  <input value={addrDraft.line1} onChange={(e) => setAddrDraft((p) => ({ ...p, line1: e.target.value }))} className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm" placeholder="House no, street" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-ink mb-1">Address line 2</label>
                  <input value={addrDraft.line2} onChange={(e) => setAddrDraft((p) => ({ ...p, line2: e.target.value }))} className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm" placeholder="Apartment, landmark (optional)" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">City / Town *</label>
                  <input value={addrDraft.city} onChange={(e) => setAddrDraft((p) => ({ ...p, city: e.target.value }))} className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">District *</label>
                  <select value={addrDraft.district} onChange={(e) => setAddrDraft((p) => ({ ...p, district: e.target.value }))} className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm">
                    <option value="">Select district</option>
                    {sriLankaDistricts.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-1">Postal code</label>
                  <input value={addrDraft.postal_code} onChange={(e) => setAddrDraft((p) => ({ ...p, postal_code: e.target.value }))} className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm" placeholder="10100" />
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={saveAddress} disabled={addrSaving} className="rounded-lg bg-leaf px-4 py-2 text-sm font-semibold text-on-leaf hover:bg-leaf-strong disabled:opacity-60">
                  {addrSaving ? "Saving..." : "Save address"}
                </button>
                <button type="button" onClick={() => setAddrEditing(null)} className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-leaf">
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}