import { AppHeader } from "@/components/AppHeader";
import { HomeFormLoader } from "@/components/HomeFormLoader";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader current="nueva" />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Nueva parrilla de contenido
          </h1>
          <p className="mt-2 text-slate-600">
            Completa este formulario y la herramienta investigará a la
            competencia, propondrá pilares y armará un calendario día a día listo
            para editar y exportar.
          </p>
        </div>
        <HomeFormLoader />
      </main>
    </div>
  );
}
