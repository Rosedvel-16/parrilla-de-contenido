# Parrilla de contenido — LernyMart

Herramienta interna para que el equipo de marketing genere parrillas de contenido mensuales con ayuda de IA (investigación de competencia incluida).

---

## Qué necesitas antes de empezar

Pídele al equipo técnico (o a quien administre las cuentas) estas claves y pégalas en un archivo `.env.local` (usa `.env.example` como guía):

| Variable | Dónde se obtiene |
|----------|------------------|
| `OPENROUTER_API_KEY` | [OpenRouter](https://openrouter.ai/) → Keys |
| `SERPAPI_API_KEY` | Misma credencial SerpAPI que usan otras automatizaciones internas |
| `NEXT_PUBLIC_SUPABASE_URL` | Proyecto Supabase → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Proyecto Supabase → Settings → API (anon / public) |
| `SUPABASE_SERVICE_ROLE_KEY` | Proyecto Supabase → Settings → API (service_role) — **secreta** |

Modelo de IA configurado: `openai/gpt-4o-mini` (en `config/brand-context.ts`).

---

## Crear el proyecto en Supabase (pasos)

1. Entra a [supabase.com](https://supabase.com) con la cuenta donde vivirá esta app.
2. **New project** → elige organización, nombre (ej. `parrilla-contenido`), contraseña de DB y región cercana.
3. Cuando el proyecto esté listo, ve a **SQL Editor** → New query.
4. Copia y pega todo el contenido de `supabase/schema.sql` y pulsa **Run**.
5. Ve a **Project Settings → API** y copia:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY` (no la compartas ni la pongas en el navegador)

No hace falta Auth: la app trabaja sin login; las API routes del servidor usan la service role.

---

## Instalar y correr en local

1. Abre una terminal en la carpeta del proyecto.
2. Instala dependencias:

```bash
npm install
```

3. Crea `.env.local` a partir de `.env.example` y completa las variables.
4. Arranca la app:

```bash
npm run dev
```

5. Abre [http://localhost:3000](http://localhost:3000) en el navegador.

---

## Cómo usarla (para marketing)

1. En **Nueva parrilla**, elige el rango de fechas del mes (o del periodo que necesites).
2. Si tienes un foco del mes (lanzamiento, fin de mes, etc.), escríbelo en “Objetivo del mes”.
3. Ajusta los porcentajes de tipo de producción (video persona / video IA / diseño). Deben sumar 100%.
4. Marca los formatos y redes que quieres incluir.
5. Revisa la lista de competidores (Hotmart, Platzi, Udemy, Crehana…). Quita o agrega según el mes. **Siempre se investiga competencia antes de generar.**
6. Deja que la IA proponga pilares, o escribe los tuyos.
7. Pulsa **Generar parrilla de contenido** y espera 1–2 minutos.
8. En la pantalla de resultado puedes:
   - Editar cualquier celda de la tabla
   - Regenerar solo un día
   - Exportar a CSV o Excel
   - Ver el resumen ejecutivo y los hallazgos de competencia (sección colapsable)
9. En **Historial** encuentras parrillas anteriores: abrir, duplicar (precarga el formulario para un mes nuevo) o eliminar.

---

## Editar el contexto de marca

Si cambia el manual de marca o la descripción del negocio, edita solo:

`config/brand-context.ts`

No hace falta tocar el resto del código.

---

## Estructura rápida (para el equipo técnico)

- `src/app/api/generate` — pipeline: SerpAPI → resumen LLM → pilares → parrilla → resumen → guarda en Supabase
- `src/app/api/regenerate-row` — regenera una fila
- `src/app/api/parrillas` — listado / CRUD
- `src/lib/pipeline.ts` — pasos encadenados de generación
- `src/lib/serpapi.ts` — búsquedas Google vía SerpAPI
- `src/lib/openrouter.ts` — llamadas al LLM
- `supabase/schema.sql` — tabla `parrillas_contenido`

---

## Deploy (sugerido)

Sube el repo a Vercel (u otro host Node), configura las mismas variables de entorno del `.env.local` (sin el archivo en el repo) y apunta el dominio interno del equipo.
