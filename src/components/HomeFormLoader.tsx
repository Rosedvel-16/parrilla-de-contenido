"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { HomeClient } from "@/components/HomeClient";
import type { FormParametros } from "@/types/parrilla";
import { Suspense } from "react";

function LoaderInner() {
  const search = useSearchParams();
  const [initial, setInitial] = useState<Partial<FormParametros> | undefined>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (search.get("duplicar") === "1") {
      try {
        const raw = sessionStorage.getItem("parrilla_duplicate_params");
        if (raw) {
          setInitial(JSON.parse(raw) as FormParametros);
          sessionStorage.removeItem("parrilla_duplicate_params");
        }
      } catch {
        /* ignore */
      }
    }
    setReady(true);
  }, [search]);

  if (!ready) {
    return <p className="text-sm text-slate-500">Cargando formulario…</p>;
  }

  return <HomeClient initialParams={initial} />;
}

export function HomeFormLoader() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-500">Cargando…</p>}>
      <LoaderInner />
    </Suspense>
  );
}
