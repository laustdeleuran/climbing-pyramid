"use client";

import { useCallback, useEffect, useState } from "react";
import Dashboard from "@/components/Dashboard";
import UploadScreen from "@/components/UploadScreen";
import { countTicks } from "@/lib/db";

export default function Page() {
  const [view, setView] = useState<"loading" | "upload" | "dashboard">("loading");

  useEffect(() => {
    countTicks()
      .then((n) => setView(n > 0 ? "dashboard" : "upload"))
      .catch(() => setView("upload"));
  }, []);

  const handleLoaded = useCallback(() => setView("dashboard"), []);
  const handleCleared = useCallback(() => setView("upload"), []);

  if (view === "loading") {
    return (
      <main className="shell">
        <p className="muted">Loading…</p>
      </main>
    );
  }
  if (view === "upload") {
    return <UploadScreen onLoaded={handleLoaded} />;
  }
  return <Dashboard onCleared={handleCleared} />;
}
