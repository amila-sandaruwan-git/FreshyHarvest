// app/profile/page.js
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function ProfilePage() {
  const { user, profile, refreshProfile, loading: authLoading } = useAuth();
  const supabase = createClient();
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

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
        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            My Profile
          </h1>
          {!isEditing ? (
            <button
              onClick={handleStartEdit}
              className="rounded-lg bg-leaf px-5 py-2.5 text-sm font-semibold text-on-leaf transition-colors hover:bg-leaf-strong"
            >
              Edit Profile
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={handleCancel}
                disabled={saving}
                className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-leaf disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || uploading}
                className="rounded-lg bg-leaf px-5 py-2.5 text-sm font-semibold text-on-leaf transition-colors hover:bg-leaf-strong disabled:opacity-50"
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

        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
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
                  className="absolute right-4 top-4 rounded-lg bg-ink/60 px-4 py-2 text-sm font-medium text-white backdrop-blur hover:bg-ink/80 transition"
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
                    className="w-full max-w-md rounded-lg border border-line bg-paper px-4 py-2 text-2xl font-display font-bold text-ink focus:outline-none focus:border-leaf"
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
                      className="w-full rounded-lg border border-line bg-paper px-4 py-3 text-sm text-ink focus:outline-none focus:border-leaf resize-none"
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
                        className="w-full rounded-lg border border-line bg-paper px-4 py-2 text-sm text-ink focus:outline-none focus:border-leaf"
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
                        className="w-full rounded-lg border border-line bg-paper px-4 py-2 text-sm text-ink focus:outline-none focus:border-leaf"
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
                          className="flex-1 rounded-lg border border-line bg-paper px-4 py-2 text-sm text-ink focus:outline-none focus:border-leaf"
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
                          className="flex-1 rounded-lg border border-line bg-paper px-4 py-2 text-sm text-ink focus:outline-none focus:border-leaf"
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
                          className="flex-1 rounded-lg border border-line bg-paper px-4 py-2 text-sm text-ink focus:outline-none focus:border-leaf"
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
      </div>
    </div>
  );
}