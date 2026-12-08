"use client";
// File: components/FarmerRegisterVideoSection.js
// Purpose: UI component: FarmerRegisterVideoSection.
// What this code does: Reusable UI component used by pages/layouts for FarmerRegisterVideoSection functionality.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import VideoSection from "@/components/VideoSection";

export default function FarmerRegisterVideoSection(props) {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const [showMsg, setShowMsg] = useState(false);

  const handleRegisterFarmer = () => {
    if (!loading && user && profile?.role === "farmer") {
      setShowMsg(true);
      return;
    }
    // Send buyers and not-logged-in users to the farmer registration form.
    router.push("/register/farmer");
  };

  const primaryCta = props.primaryCta?.farmerRegister
    ? { ...props.primaryCta, onClick: handleRegisterFarmer }
    : props.primaryCta;
  const secondaryCta = props.secondaryCta?.farmerRegister
    ? { ...props.secondaryCta, onClick: handleRegisterFarmer }
    : props.secondaryCta;

  return (
    <>
      <VideoSection {...props} primaryCta={primaryCta} secondaryCta={secondaryCta} />
      {showMsg && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4" onClick={() => setShowMsg(false)}>
          <div className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="text-4xl mb-3">🌾</div>
            <h3 className="text-xl font-display font-bold text-ink">You are already a farmer</h3>
            <p className="mt-2 text-muted">Your account is already registered as a farmer. You can manage your farm from the farmer dashboard.</p>
            <div className="mt-5 flex gap-2 justify-end">
              <button type="button" onClick={() => setShowMsg(false)} className="px-4 py-2.5 rounded-xl border border-line text-sm font-semibold text-ink hover:border-leaf">
                Close
              </button>
              <button type="button" onClick={() => { setShowMsg(false); router.push("/farmer/dashboard"); }} className="px-4 py-2.5 rounded-xl bg-leaf text-on-leaf text-sm font-semibold hover:bg-leaf-strong">
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
