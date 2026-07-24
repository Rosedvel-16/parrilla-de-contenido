import { AppHeader } from "@/components/AppHeader";
import { HistorialClient } from "@/components/HistorialClient";

export default function HistorialPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader current="historial" />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-slate-900">Historial</h1>
          <p className="mt-2 text-slate-600">
            Parrillas generadas anteriormente. Ábrelas para editar, duplícalas
            como base de un mes nuevo o elimínalas.
          </p>
        </div>
        <HistorialClient />
      </main>
    </div>
  );
}
