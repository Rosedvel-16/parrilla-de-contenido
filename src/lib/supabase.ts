import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { ParrillaRecord } from "@/types/parrilla";

/**
 * Clientes Supabase.
 * - Browser: anon key (solo si se necesita en cliente; hoy la UI usa API routes).
 * - Server: service role para CRUD sin Auth (herramienta interna sin login).
 */

export function createBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }
  return createClient(url, key);
}

let serverClient: SupabaseClient | null = null;

export function getServiceClient(): SupabaseClient {
  if (serverClient) return serverClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Faltan variables de Supabase (URL o SERVICE_ROLE_KEY). Configúralas en .env.local."
    );
  }

  serverClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return serverClient;
}

export type ParrillaInsert = Omit<
  ParrillaRecord,
  "id" | "created_at" | "updated_at"
>;

export async function insertParrilla(
  data: ParrillaInsert
): Promise<ParrillaRecord> {
  const sb = getServiceClient();
  const { data: row, error } = await sb
    .from("parrillas_contenido")
    .insert(data)
    .select()
    .single();

  if (error) {
    console.error("Supabase insert:", error);
    throw new Error(
      "No se pudo guardar la parrilla en la base de datos. Revisa la configuración de Supabase."
    );
  }
  return row as ParrillaRecord;
}

export async function listParrillas(): Promise<ParrillaRecord[]> {
  const sb = getServiceClient();
  const { data, error } = await sb
    .from("parrillas_contenido")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase list:", error);
    throw new Error("No se pudo cargar el historial.");
  }
  return (data || []) as ParrillaRecord[];
}

export async function getParrilla(id: string): Promise<ParrillaRecord | null> {
  const sb = getServiceClient();
  const { data, error } = await sb
    .from("parrillas_contenido")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Supabase get:", error);
    throw new Error("No se pudo cargar la parrilla.");
  }
  return data as ParrillaRecord | null;
}

export async function updateParrilla(
  id: string,
  patch: Partial<ParrillaRecord>
): Promise<ParrillaRecord> {
  const sb = getServiceClient();
  const { data, error } = await sb
    .from("parrillas_contenido")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Supabase update:", error);
    throw new Error("No se pudieron guardar los cambios.");
  }
  return data as ParrillaRecord;
}

export async function deleteParrilla(id: string): Promise<void> {
  const sb = getServiceClient();
  const { error } = await sb.from("parrillas_contenido").delete().eq("id", id);
  if (error) {
    console.error("Supabase delete:", error);
    throw new Error("No se pudo eliminar la parrilla.");
  }
}
