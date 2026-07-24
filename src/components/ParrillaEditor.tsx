"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { EditableGrid } from "@/components/EditableGrid";
import { ExecutiveSummary } from "@/components/ExecutiveSummary";
import { ExportButtons } from "@/components/ExportButtons";
import type { FilaParrilla, ParrillaRecord } from "@/types/parrilla";

interface Props {
  initial: ParrillaRecord;
}

export function ParrillaEditor({ initial }: Props) {
  const [parrilla, setParrilla] = useState(initial);
  const [filas, setFilas] = useState<FilaParrilla[]>(initial.filas);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setParrilla(initial);
    setFilas(initial.filas);
    setDirty(false);
  }, [initial]);

  const handleFilasChange = useCallback((next: FilaParrilla[]) => {
    setFilas(next);
    setDirty(true);
  }, []);

  async function save(estado?: "editada" | "exportada") {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch(`/api/parrillas/${parrilla.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filas,
          estado: estado || "editada",
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "No se pudo guardar.");
      setParrilla(data.parrilla);
      setFilas(data.parrilla.filas);
      setDirty(false);
      setMessage(
        estado === "exportada"
          ? "Exportación registrada y cambios guardados."
          : "Cambios guardados."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar.");
    } finally {
      setSaving(false);
    }
  }

  async function regenerateRow(filaId: string) {
    setError(null);
    // Guardar primero si hay cambios locales
    if (dirty) {
      await save("editada");
    }
    const res = await fetch("/api/regenerate-row", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parrillaId: parrilla.id, filaId }),
    });
    const data = await res.json();
    if (!data.ok) {
      setError(data.error || "No se pudo regenerar la fila.");
      return;
    }
    setParrilla(data.parrilla);
    setFilas(data.parrilla.filas);
    setDirty(false);
    setMessage("Fila regenerada.");
  }

  const filenameBase = `parrilla-${parrilla.fecha_desde}_${parrilla.fecha_hasta}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">
            <Link href="/historial" className="hover:underline">
              Historial
            </Link>{" "}
            / {parrilla.titulo || "Parrilla"}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            {parrilla.titulo || "Parrilla de contenido"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {parrilla.fecha_desde} → {parrilla.fecha_hasta} · Estado:{" "}
            <span className="font-medium text-slate-700">{parrilla.estado}</span>
            {dirty ? " · cambios sin guardar" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ExportButtons
            filas={filas}
            filenameBase={filenameBase}
            onExported={() => save("exportada")}
          />
          <button
            type="button"
            disabled={saving || !dirty}
            onClick={() => save("editada")}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>
        </div>
      </div>

      {message ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          {message}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <ExecutiveSummary
        resumen={parrilla.resumen_ejecutivo}
        investigacion={parrilla.investigacion_competencia}
        pilares={parrilla.pilares}
      />

      <div>
        <h2 className="mb-2 text-base font-semibold text-slate-900">
          Parrilla editable
        </h2>
        <p className="mb-3 text-sm text-slate-500">
          Haz clic en cualquier celda para editar. Usa &quot;Regenerar&quot; para
          pedir una nueva idea solo de ese día.
        </p>
        <EditableGrid
          filas={filas}
          onChange={handleFilasChange}
          onRegenerateRow={regenerateRow}
          disabled={saving}
        />
      </div>
    </div>
  );
}
