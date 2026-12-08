"use client";
// File: components/AdminDocLink.js
// Purpose: UI component: AdminDocLink.
// What this code does: Reusable UI component used by pages/layouts for AdminDocLink functionality.
// components/AdminDocLink.js

import { useState } from "react";
import { getDocSignedUrl } from "@/backend/actions/admin.actions";

export default function AdminDocLink({ path, label }) {
  const [loading, setLoading] = useState(false);

  if (!path) {
    return (
      <span className="text-xs text-gray-400 italic">{label}: not provided</span>
    );
  }

  const handleView = async () => {
    setLoading(true);
    const url = await getDocSignedUrl(path);
    setLoading(false);
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      alert("Failed to generate link. Check the file path and bucket.");
    }
  };

  return (
    <button
      onClick={handleView}
      disabled={loading}
      className="text-xs font-semibold text-green-600 hover:underline disabled:opacity-50"
    >
      {loading ? "Loading..." : `📄 View ${label}`}
    </button>
  );
}