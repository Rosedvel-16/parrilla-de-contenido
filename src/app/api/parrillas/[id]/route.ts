import { NextRequest, NextResponse } from "next/server";
import {
  getParrilla,
  updateParrilla,
  deleteParrilla,
} from "@/lib/supabase";
import type {
  ApiErrorResponse,
  EstadoParrilla,
  FilaParrilla,
  FormParametros,
  ResumenEjecutivo,
} from "@/types/parrilla";

type Ctx = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    const row = await getParrilla(params.id);
    if (!row) {
      return NextResponse.json(
        { ok: false, error: "Parrilla no encontrada." } satisfies ApiErrorResponse,
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, parrilla: row });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Error al cargar.",
      } satisfies ApiErrorResponse,
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const body = await req.json();
    const patch: {
      filas?: FilaParrilla[];
      estado?: EstadoParrilla;
      titulo?: string;
      resumen_ejecutivo?: ResumenEjecutivo;
    } = {};

    if (body.filas) patch.filas = body.filas;
    if (body.estado) patch.estado = body.estado;
    if (body.titulo !== undefined) patch.titulo = body.titulo;
    if (body.resumen_ejecutivo)
      patch.resumen_ejecutivo = body.resumen_ejecutivo as ResumenEjecutivo;

    if (patch.filas && !patch.estado) {
      patch.estado = "editada";
    }

    const updated = await updateParrilla(params.id, patch);
    return NextResponse.json({ ok: true, parrilla: updated });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "No se pudo guardar.",
      } satisfies ApiErrorResponse,
      { status: 500 }
    );
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    await deleteParrilla(params.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "No se pudo eliminar.",
      } satisfies ApiErrorResponse,
      { status: 500 }
    );
  }
}

/** Duplicar: copia parámetros (sin fechas) para precargar un nuevo mes. */
export async function POST(req: NextRequest, { params }: Ctx) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      action?: string;
      fechaDesde?: string;
      fechaHasta?: string;
    };

    if (body.action !== "duplicate") {
      return NextResponse.json(
        { ok: false, error: "Acción no reconocida." } satisfies ApiErrorResponse,
        { status: 400 }
      );
    }

    const original = await getParrilla(params.id);
    if (!original) {
      return NextResponse.json(
        { ok: false, error: "Parrilla no encontrada." } satisfies ApiErrorResponse,
        { status: 404 }
      );
    }

    // Devuelve parámetros listos para el formulario (no genera aún).
    const parametros: FormParametros = {
      ...original.parametros,
      fechaDesde: body.fechaDesde || "",
      fechaHasta: body.fechaHasta || "",
    };

    return NextResponse.json({
      ok: true,
      parametros,
      mensaje:
        "Parámetros listos. Elige nuevas fechas y genera de nuevo desde el inicio.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "No se pudo duplicar.",
      } satisfies ApiErrorResponse,
      { status: 500 }
    );
  }
}
