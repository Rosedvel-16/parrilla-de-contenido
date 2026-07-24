import { NextResponse } from "next/server";
import { listParrillas } from "@/lib/supabase";
import type { ApiErrorResponse } from "@/types/parrilla";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await listParrillas();
    return NextResponse.json({ ok: true, items });
  } catch (err) {
    console.error("GET /api/parrillas:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "No se pudo cargar el historial.",
      } satisfies ApiErrorResponse,
      { status: 500 }
    );
  }
}
