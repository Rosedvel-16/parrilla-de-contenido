"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ParrillaRecord } from "@/types/parrilla";

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString("es-PE", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function HistorialClient() {
  const router = useRouter();
  const [items, setItems] = useState<ParrillaRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/parrillas");
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Error al cargar.");
      setItems(data.items || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo cargar el historial."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id: string) {
    if (
      !confirm(
        "¿Eliminar esta parrilla? Esta acción no se puede deshacer."
      )
    ) {
      return;
    }
    setBusyId(id);
    try {
      const res = await fetch(`/api/parrillas/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      setItems((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "No se pudo eliminar.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDuplicate(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/parrillas/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "duplicate" }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      // Guardar params en sessionStorage para precargar el form
      sessionStorage.setItem(
        "parrilla_duplicate_params",
        JSON.stringify(data.parametros)
      );
      router.push("/?duplicar=1");
    } catch (err) {
      alert(err instanceof Error ? err.message : "No se pudo duplicar.");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <p className="text-sm text-slate-500">Cargando historial…</p>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
        <p>{error}</p>
        <button
          type="button"
          onClick={load}
          className="mt-2 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
        <p className="text-slate-700">Aún no hay parrillas guardadas.</p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Crear la primera
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((p) => (
        <li
          key={p.id}
          className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <Link
              href={`/parrilla/${p.id}`}
              className="font-semibold text-slate-900 hover:underline"
            >
              {p.titulo || "Sin título"}
            </Link>
            <p className="mt-1 text-sm text-slate-500">
              {p.fecha_desde} → {p.fecha_hasta} · {p.estado} · creada{" "}
              {formatDate(p.created_at)}
            </p>
            <p className="text-xs text-slate-400">
              {(p.filas || []).length} piezas
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/parrilla/${p.id}`}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Abrir
            </Link>
            <button
              type="button"
              disabled={busyId === p.id}
              onClick={() => handleDuplicate(p.id)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              Duplicar
            </button>
            <button
              type="button"
              disabled={busyId === p.id}
              onClick={() => handleDelete(p.id)}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              Eliminar
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
