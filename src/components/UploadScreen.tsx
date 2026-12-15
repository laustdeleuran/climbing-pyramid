"use client";

import { useCallback, useRef, useState } from "react";
import { BASE_PATH } from "@/lib/base";
import { mapTickRows, parseCsv } from "@/lib/csv";
import { importTicks } from "@/lib/db";

export default function UploadScreen({ onLoaded }: { onLoaded: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadText = useCallback(
    async (text: string, source: string) => {
      setBusy(true);
      setError(null);
      try {
        const rows = mapTickRows(parseCsv(text));
        if (rows.length === 0) {
          throw new Error("no tick rows found — is this a Mountain Project ticks CSV?");
        }
        await importTicks(rows);
        onLoaded();
      } catch (e) {
        setError(`${source}: ${e instanceof Error ? e.message : String(e)}`);
        setBusy(false);
      }
    },
    [onLoaded],
  );

  const handleFile = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => void loadText(String(reader.result ?? ""), file.name);
      reader.onerror = () => setError(`Could not read ${file.name}`);
      reader.readAsText(file);
    },
    [loadText],
  );

  const loadSample = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`${BASE_PATH}/sample-ticks.csv`);
      if (!res.ok) throw new Error(`could not fetch sample data (HTTP ${res.status})`);
      await loadText(await res.text(), "sample-ticks.csv");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  }, [loadText]);

  return (
    <main className="shell narrow">
      <h1>Climbing Pyramid</h1>
      <p className="muted">
        Upload the ticks CSV from your{" "}
        <a href="https://www.mountainproject.com" target="_blank" rel="noreferrer">
          Mountain Project
        </a>{" "}
        profile (Ticks &rarr; download CSV). Everything is parsed and stored locally in your browser
        (client-side SQLite) — nothing is uploaded anywhere.
      </p>

      <div
        className={`dropzone${drag ? " drag" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
      >
        <p>{busy ? "Importing…" : "Drop your ticks CSV here, or click to choose a file"}</p>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          hidden
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      <div className="row">
        <button className="secondary" onClick={loadSample} disabled={busy}>
          Try with sample data
        </button>
      </div>

      {error && <p className="error">{error}</p>}
    </main>
  );
}
