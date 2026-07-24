import { NextRequest, NextResponse } from "next/server";
import { getParrilla, updateParrilla } from "@/lib/supabase";
import { regenerateSingleRow } from "@/lib/pipeline";
import type { ApiErrorResponse, FilaParrilla } from "@/types/parrilla";

export const maxDuration = 120;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { parrillaId, filaId } = body as {
      parrillaId?: string;
      filaId?: string;
    };

    if (!parrillaId || !filaId) {
      return NextResponse.json(
        {
          ok: false,
          error: "Faltan datos para regenerar la fila.",
        } satisfies ApiErrorResponse,
        { status: 400 }
      );
    }

    const parrilla = await getParrilla(parrillaId);
    if (!parrilla) {
      return NextResponse.json(
        { ok: false, error: "No encontramos esa parrilla." } satisfies ApiErrorResponse,
        { status: 404 }
      );
    }

    const idx = parrilla.filas.findIndex((f) => f.id === filaId);
    if (idx < 0) {
      return NextResponse.json(
        { ok: false, error: "No encontramos esa fila." } satisfies ApiErrorResponse,
        { status: 404 }
      );
    }

    const filaActual = parrilla.filas[idx];
    const filasVecinas = parrilla.filas.filter(
      (_, i) => Math.abs(i - idx) <= 2 && i !== idx
    );

    let nueva: FilaParrilla;
    try {
      nueva = await regenerateSingleRow({
        form: parrilla.parametros,
        investigacion: parrilla.investigacion_competencia,
        pilares: parrilla.pilares,
        filaActual,
        filasVecinas,
      });
    } catch (err) {
      console.error("regenerate row:", err);
      return NextResponse.json(
        {
          ok: false,
          error:
            err instanceof Error
              ? err.message
              : "No se pudo regenerar la fila. Intenta de nuevo.",
        } satisfies ApiErrorResponse,
        { status: 502 }
      );
    }

    const filas = [...parrilla.filas];
    filas[idx] = nueva;

    const updated = await updateParrilla(parrillaId, {
      filas,
      estado: "editada",
    });

    return NextResponse.json({ ok: true, fila: nueva, parrilla: updated });
  } catch (err) {
    console.error("POST /api/regenerate-row:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Error al regenerar. Intenta de nuevo.",
      } satisfies ApiErrorResponse,
      { status: 500 }
    );
  }
}
