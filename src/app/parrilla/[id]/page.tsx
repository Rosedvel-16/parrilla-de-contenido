"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { ParrillaEditor } from "@/components/ParrillaEditor";
import type { ParrillaRecord } from "@/types/parrilla";

export default function ParrillaPage({ params }: { params: { id: string } }) {
  const [parrilla, setParrilla] = useState<ParrillaRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/parrillas/${params.id}`);
        const data = await res.json();
        if (cancelled) return;
        if (!data.ok) {
          setError(data.error || "No encontrada.");
          return;
        }
        setParrilla(data.parrilla);
      } catch {
        if (!cancelled) setError("No se pudo cargar la parrilla.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {loading ? (
          <p className="text-sm text-slate-500">Cargando parrilla…</p>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <p>{error}</p>
            <Link href="/historial" className="mt-2 inline-block underline">
              Volver al historial
            </Link>
          </div>
        ) : parrilla ? (
          <ParrillaEditor initial={parrilla} />
        ) : null}
      </main>
    </div>
  );
}
