"use client";
// File: app/register/farmer/page.js
// Purpose: Farmer registration page.
// What this code does: Renders the farmer page UI and handles its data/loading/interaction logic.
// app/register/farmer/page.js


import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { sriLankaDistricts, produceTypesList } from "@/lib/sriLankaDistricts";

function validatePasswordStrength(password) {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (!/[A-Z]/.test(password)) return "Password must include an uppercase letter";
  if (!/[a-z]/.test(password)) return "Password must include a lowercase letter";
  if (!/[0-9]/.test(password)) return "Password must include a number";
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) return "Password must include a symbol";
  return null;
}

export default function FarmerRegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ✅ New: file uploads
  const [nicFront, setNicFront] = useState(null);
  const [nicBack, setNicBack] = useState(null);
  const [landDoc, setLandDoc] = useState(null);

  const [form, setForm] = useState({
    full_name: "", email: "", phone: "", nic_number: "",
    farm_name: "", district: "", village: "", produce_types: [], farm_description: "",
    land_size: "", land_ownership: "", land_address: "",
    password: "", confirm_password: "", agree: false,
  });

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const toggleProduce = (item) => {
    setForm((prev) => ({
      ...prev,
      produce_types: prev.produce_types.includes(item)
        ? prev.produce_types.filter((p) => p !== item)
        : [...prev.produce_types, item],
    }));
  };

  const validateStep = () => {
    setError("");
    if (step === 1) {
      if (!form.full_name.trim()) return "Please enter your full name";
      if (!/^\S+@\S+\.\S+$/.test(form.email)) return "Please enter a valid email";
      if (!/^0\d{9}$/.test(form.phone.replace(/\s/g, ""))) return "Phone must be 10 digits starting with 0";
      if (form.nic_number.length < 10) return "Please enter a valid NIC number";
      if (!nicFront) return "Please upload your NIC front image";
      if (!nicBack) return "Please upload your NIC back image";
    }
    if (step === 2) {
      if (!form.farm_name.trim()) return "Please enter your farm name";
      if (!form.district) return "Please select your district";
      if (!form.village.trim()) return "Please enter your village";
      if (form.produce_types.length === 0) return "Please select at least one produce type";
      if (form.farm_description.trim().length < 20) return "Description must be at least 20 characters";
      if (!landDoc) return "Please upload your land document (deed / registry / GPS)";
    }
    if (step === 3) {
      const pwdErr = validatePasswordStrength(form.password);
      if (pwdErr) return pwdErr;
      if (form.password !== form.confirm_password) return "Passwords do not match";
      if (!form.agree) return "Please agree to the terms";
    }
    return null;
  };

  const next = () => {
    const err = validateStep();
    if (err) return setError(err);
    setStep(step + 1);
  };

  const back = () => {
    setError("");
    setStep(step - 1);
  };

  const handleSubmit = async () => {
    const err = validateStep();
    if (err) return setError(err);

    setLoading(true);
    setError("");

    try {
      // 1. Sign Up the User
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            full_name: form.full_name,
            role: "farmer",
            phone: form.phone,
          },
        },
      });

      if (signUpError) throw signUpError;

      if (data.user && data.user.identities && data.user.identities.length === 0) {
        throw new Error("This email is already registered. Please log in instead.");
      }

      // 2. Ensure active session (for storage + DB RLS)
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      });
      if (signInError) {
        console.warn("Auto sign-in failed, but account was created:", signInError.message);
      }

      if (data.user) {
        const userId = data.user.id;

        // 3. Upload files to storage bucket 'farmer-documents'
        const uploadFile = async (file, path) => {
          const { data: upData, error: upError } = await supabase.storage
            .from('farmer-documents')
            .upload(`${userId}/${path}`, file, { upsert: true });
          if (upError) throw new Error(`Upload failed (${path}): ${upError.message}`);
          return upData.path;
        };

        const nicFrontPath = await uploadFile(nicFront, 'nic-front');
        const nicBackPath = await uploadFile(nicBack, 'nic-back');
        const landDocPath = await uploadFile(landDoc, 'land-doc');

        // 4. Insert Farm Details (includes new path columns)
        const { error: farmError } = await supabase
          .from('farm_details')
          .insert({
            user_id: userId,
            full_name: form.full_name,
            email: form.email,
            phone: form.phone,
            farm_name: form.farm_name,
            location: `${form.village}, ${form.district}`,
            produce: form.produce_types.join(", "),
            farm_description: form.farm_description,
            nic_number: form.nic_number,
            nic_front_path: nicFrontPath,
            nic_back_path: nicBackPath,
            land_doc_path: landDocPath,
            land_size: form.land_size,
            land_ownership: form.land_ownership,
            land_address: form.land_address,
          });

        if (farmError) {
          console.error("Farm Insert Error:", farmError);
          throw new Error(`Failed to save farm details: ${farmError.message}`);
        }

        // 5. Update profile to pending
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ role: 'farmer', status: 'pending' })
          .eq('id', userId);

        if (profileError) {
          console.error("Profile Update Error:", profileError);
        }
      }

      setSuccess("Registration successful! Awaiting Admin Approval. Redirecting...");
      setTimeout(() => router.push("/farmer/pending"), 1500);
    } catch (err) {
      console.error("Registration Catch Error:", err);
      const msg = err.message || "Registration failed";
      if (msg.toLowerCase().includes("already")) {
        setError("This email is already registered. Please log in instead.");
      } else {
        setError(msg);
      }
      setLoading(false);
    }
  };

  const steps = [
    { n: 1, label: "Personal" }, { n: 2, label: "Farm" },
    { n: 3, label: "Account" }, { n: 4, label: "Review" },
  ];

  return (
    <div className="min-h-screen bg-paper py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-leaf flex items-center justify-center shadow-sm">
              <span className="text-xl text-on-leaf">🌿</span>
            </div>
            <span className="text-xl font-display font-bold text-ink">
              Freshy<span className="text-leaf">Harvest</span>
            </span>
          </Link>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-ink mb-2">Become a Farmer</h1>
          <p className="text-muted">Register your farm and start selling directly to consumers</p>
        </div>

        <div className="flex items-center justify-between mb-8 px-2">
          {steps.map((s, i) => (
            <div key={s.n} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                  step > s.n ? "bg-leaf text-on-leaf" :
                  step === s.n ? "bg-leaf text-on-leaf ring-4 ring-leaf/20" :
                  "bg-surface text-muted border border-line"
                }`}>
                  {step > s.n ? "✓" : s.n}
                </div>
                <span className={`mt-2 text-xs font-semibold ${step >= s.n ? "text-leaf" : "text-muted"}`}>
                  {s.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className={`flex-1 h-px mx-2 transition-all ${step > s.n ? "bg-leaf" : "bg-line"}`} />
              )}
            </div>
          ))}
        </div>

        <div className="bg-surface rounded-3xl shadow-sm border border-line p-6 sm:p-8">
          {step === 1 && (
            <StepPersonal
              form={form} update={update}
              nicFront={nicFront} setNicFront={setNicFront}
              nicBack={nicBack} setNicBack={setNicBack}
            />
          )}
          {step === 2 && (
            <StepFarm
              form={form} update={update} toggleProduce={toggleProduce}
              landDoc={landDoc} setLandDoc={setLandDoc}
            />
          )}
          {step === 3 && <StepAccount form={form} update={update} />}
          {step === 4 && <StepReview form={form} nicFront={nicFront} nicBack={nicBack} landDoc={landDoc} />}

          {error && (
            <div className="mt-4 flex items-start gap-3 px-4 py-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50">
              <span className="text-lg">⚠️</span>
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            </div>
          )}
          {success && (
            <div className="mt-4 flex items-start gap-3 px-4 py-3 rounded-2xl bg-leaf/10 border border-leaf/20">
              <span className="text-lg">✅</span>
              <p className="text-sm text-leaf">{success}</p>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 mt-8">
            {step > 1 ? (
              <button type="button" onClick={back} disabled={loading} className="px-5 py-3 rounded-xl font-semibold text-ink border border-line hover:border-leaf transition-all disabled:opacity-50">
                ← Back
              </button>
            ) : (
              <Link href="/for-farmers" className="px-5 py-3 rounded-xl font-semibold text-ink border border-line hover:border-leaf transition-all">
                ← Cancel
              </Link>
            )}

            {step < 4 ? (
              <button type="button" onClick={next} className="px-6 py-3 rounded-xl font-bold text-on-leaf bg-leaf hover:bg-leaf-strong shadow-sm transition-all">
                Continue →
              </button>
            ) : (
              <button type="button" onClick={handleSubmit} disabled={loading} className="px-6 py-3 rounded-xl font-bold text-on-leaf bg-leaf hover:bg-leaf-strong shadow-sm transition-all disabled:opacity-60">
                {loading ? "Registering..." : "Complete Registration"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", placeholder }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-ink mb-2">{label}</label>
      <input
        type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-4 py-3.5 rounded-xl border border-line bg-paper text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-leaf focus:border-transparent transition"
      />
    </div>
  );
}

function FileField({ label, file, setFile, accept = "image/*,application/pdf" }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-ink mb-2">{label}</label>
      <input
        type="file" accept={accept}
        onChange={(e) => setFile(e.target.files?.[0] || null)}
        className="w-full text-sm text-ink file:mr-3 file:px-4 file:py-2.5 file:rounded-lg file:border-0 file:bg-leaf file:text-on-leaf file:font-semibold file:cursor-pointer hover:file:bg-leaf-strong border border-line rounded-xl bg-paper px-2 py-2"
      />
      {file && <p className="text-xs text-leaf mt-1">✓ {file.name}</p>}
    </div>
  );
}

function StepPersonal({ form, update, nicFront, setNicFront, nicBack, setNicBack }) {
  return (
    <div className="space-y-5 animate-fade-up">
      <div className="mb-4">
        <h2 className="text-xl font-display font-bold text-ink mb-1">Personal Information</h2>
        <p className="text-sm text-muted">Tell us about yourself</p>
      </div>
      <Field label="Full Name" value={form.full_name} onChange={(v) => update("full_name", v)} placeholder="e.g. Pasindu Hansana" />
      <Field label="Email Address" type="email" value={form.email} onChange={(v) => update("email", v)} placeholder="you@example.com" />
      <Field label="Phone Number" type="tel" value={form.phone} onChange={(v) => update("phone", v)} placeholder="0771234567" />
      <Field label="NIC Number" value={form.nic_number} onChange={(v) => update("nic_number", v)} placeholder="e.g. 123456789V" />
      <FileField label="NIC Front (image or PDF)" file={nicFront} setFile={setNicFront} />
      <FileField label="NIC Back (image or PDF)" file={nicBack} setFile={setNicBack} />
    </div>
  );
}

function StepFarm({ form, update, toggleProduce, landDoc, setLandDoc }) {
  return (
    <div className="space-y-5 animate-fade-up">
      <div className="mb-4">
        <h2 className="text-xl font-display font-bold text-ink mb-1">Farm Information</h2>
        <p className="text-sm text-muted">Details about your farm and produce</p>
      </div>
      <Field label="Farm Name" value={form.farm_name} onChange={(v) => update("farm_name", v)} placeholder="e.g. Hansana Family Farm" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-ink mb-2">District</label>
          <select value={form.district} onChange={(e) => update("district", e.target.value)} className="w-full px-4 py-3.5 rounded-xl border border-line bg-paper text-ink focus:outline-none focus:ring-2 focus:ring-leaf transition">
            <option value="">Select district</option>
            {sriLankaDistricts.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <Field label="Village / Town" value={form.village} onChange={(v) => update("village", v)} placeholder="e.g. Imaduwa" />
      </div>
      <div>
        <label className="block text-sm font-semibold text-ink mb-2">What do you grow?</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {produceTypesList.map((item) => {
            const selected = form.produce_types.includes(item);
            return (
              <button key={item} type="button" onClick={() => toggleProduce(item)}
                className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  selected ? "bg-leaf text-on-leaf" : "bg-paper border border-line text-ink hover:border-leaf"
                }`}
              >
                {selected ? "✓ " : ""}{item}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <label className="block text-sm font-semibold text-ink mb-2">Farm Description</label>
        <textarea value={form.farm_description} onChange={(e) => update("farm_description", e.target.value)} rows={4}
          className="w-full px-4 py-3.5 rounded-xl border border-line bg-paper text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-leaf transition resize-none"
          placeholder="Tell customers about your farm..."
        />
      </div>

      {/* Land Information block */}
      <div className="pt-4 border-t border-line">
        <h3 className="text-lg font-display font-bold text-ink mb-3">Land Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Land Size" value={form.land_size} onChange={(v) => update("land_size", v)} placeholder="e.g. 2 acres" />
          <div>
            <label className="block text-sm font-semibold text-ink mb-2">Ownership</label>
            <select value={form.land_ownership} onChange={(e) => update("land_ownership", e.target.value)} className="w-full px-4 py-3.5 rounded-xl border border-line bg-paper text-ink focus:outline-none focus:ring-2 focus:ring-leaf transition">
              <option value="">Select</option>
              <option value="owned">Owned</option>
              <option value="leased">Leased</option>
              <option value="permit">Permit</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
        <div className="mt-4">
          <Field label="Land Address (or GPS / Deed No.)" value={form.land_address} onChange={(v) => update("land_address", v)} placeholder="Deed no., registry no., or GPS pin" />
        </div>
        <div className="mt-4">
          <FileField label="Land Document (deed / paddy registry / GPS) *" file={landDoc} setFile={setLandDoc} />
        </div>
      </div>
    </div>
  );
}

function StepAccount({ form, update }) {
  return (
    <div className="space-y-5 animate-fade-up">
      <div className="mb-4">
        <h2 className="text-xl font-display font-bold text-ink mb-1">Account Setup</h2>
        <p className="text-sm text-muted">Create your login credentials</p>
      </div>
      <Field label="Password" type="password" value={form.password} onChange={(v) => update("password", v)} placeholder="8+ chars, upper/lower/number/symbol" />
      <Field label="Confirm Password" type="password" value={form.confirm_password} onChange={(v) => update("confirm_password", v)} placeholder="Re-enter your password" />
      <label className="flex items-start gap-3 cursor-pointer p-4 rounded-xl bg-paper border border-line hover:border-leaf transition">
        <input type="checkbox" checked={form.agree} onChange={(e) => update("agree", e.target.checked)} className="mt-1 w-5 h-5 rounded accent-leaf cursor-pointer" />
        <span className="text-sm text-ink">I confirm that the information provided is accurate, and I agree to the Terms of Service.</span>
      </label>
    </div>
  );
}

function StepReview({ form, nicFront, nicBack, landDoc }) {
  return (
    <div className="space-y-5 animate-fade-up">
      <div className="mb-4">
        <h2 className="text-xl font-display font-bold text-ink mb-1">Review Your Details</h2>
        <p className="text-sm text-muted">Please confirm everything looks correct</p>
      </div>
      <div className="space-y-4">
        <ReviewSection title="Personal">
          <ReviewRow label="Full Name" value={form.full_name} />
          <ReviewRow label="Email" value={form.email} />
          <ReviewRow label="Phone" value={form.phone} />
          <ReviewRow label="NIC Number" value={form.nic_number} />
          <ReviewRow label="NIC Front" value={nicFront?.name} />
          <ReviewRow label="NIC Back" value={nicBack?.name} />
        </ReviewSection>
        <ReviewSection title="Farm">
          <ReviewRow label="Farm Name" value={form.farm_name} />
          <ReviewRow label="Location" value={`${form.village}, ${form.district}`} />
          <ReviewRow label="Produce" value={form.produce_types.join(", ")} />
          <ReviewRow label="Land Size" value={form.land_size} />
          <ReviewRow label="Ownership" value={form.land_ownership} />
          <ReviewRow label="Land Doc" value={landDoc?.name} />
        </ReviewSection>
      </div>
    </div>
  );
}

function ReviewSection({ title, children }) {
  return (
    <div className="rounded-xl border border-line p-4 bg-paper">
      <p className="text-xs font-bold uppercase tracking-wider text-leaf mb-3">{title}</p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-muted">{label}</span>
      <span className="font-semibold text-ink text-right break-words max-w-[60%]">{value || "—"}</span>
    </div>
  );
}