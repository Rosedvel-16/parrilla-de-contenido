"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ContentForm } from "@/components/ContentForm";
import { LoadingState } from "@/components/LoadingState";
import type { FormParametros } from "@/types/parrilla";

interface Props {
  initialParams?: Partial<FormParametros>;
}

export function HomeClient({ initialParams }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(data: FormParametros) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error || "No se pudo generar la parrilla.");
        return;
      }
      router.push(`/parrilla/${json.parrilla.id}`);
    } catch {
      setError(
        "Hubo un problema de conexión. Revisa tu internet e intenta de nuevo."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {loading ? (
        <LoadingState tip="Estamos buscando qué publica la competencia y luego armamos tu mes completo." />
      ) : null}

      {error ? (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <p className="font-medium">No se pudo generar la parrilla</p>
          <p className="mt-1">{error}</p>
          <button
            type="button"
            onClick={() => setError(null)}
            className="mt-3 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-50"
          >
            Cerrar y reintentar
          </button>
        </div>
      ) : null}

      <ContentForm
        initial={initialParams}
        onSubmit={handleSubmit}
        submitting={loading}
      />
    </>
  );
}
