// Contrato con Rockie (rockie.plus): el Cuaderno de cada curso vive en un iframe.
//
// Venus -> Rockie: curso, nombre, tema e idioma. Nada del estudiante.
// Rockie -> Venus: solo tres avisos fijos (listo, alto, abrir-en-grande).
// Las notas nunca salen hacia Venus.

const URL_PRODUCCION = "https://rockie.plus"

/** Origen de Rockie. Si la variable falta o está mal escrita, se usa producción. */
export function origenRockie(valor: string | undefined): string {
  try {
    const url = new URL(valor || URL_PRODUCCION)
    return /^https?:$/.test(url.protocol) ? url.origin : URL_PRODUCCION
  } catch {
    return URL_PRODUCCION
  }
}

export const ROCKIE_ORIGEN = origenRockie(process.env.NEXT_PUBLIC_ROCKIE_URL)

export interface CursoCuaderno {
  /** `cursos.code`: único y estable. El `id` numérico cambia de una base a otra. */
  codigo: string
  nombre: string
}

// Venus es oscuro fijo y está en español (app/layout.tsx).
const TEMA = "oscuro"
const IDIOMA = "es"

export function urlCuaderno({ codigo, nombre }: CursoCuaderno, origen = ROCKIE_ORIGEN): string {
  const params = new URLSearchParams({ curso: codigo, nombre, tema: TEMA, idioma: IDIOMA })
  return `${origen}/embed/cuaderno?${params}`
}

export function mensajeConfig({ codigo, nombre }: CursoCuaderno) {
  return { fuente: "venus", v: 1, tipo: "config", curso: codigo, nombre, tema: TEMA, idioma: IDIOMA } as const
}

export type AvisoRockie =
  | { tipo: "listo"; conectado: boolean }
  | { tipo: "alto"; alto: number }
  | { tipo: "abrir-en-grande" }

/**
 * Lee un aviso de Rockie. Devuelve null si no viene de su origen, si no lo
 * manda nuestro iframe o si no tiene una de las tres formas conocidas.
 */
export function leerAvisoRockie(
  evento: { origin: string; source: unknown; data: unknown },
  ventana: unknown,
  origen = ROCKIE_ORIGEN,
): AvisoRockie | null {
  if (evento.origin !== origen || !ventana || evento.source !== ventana) return null
  const d = evento.data as Record<string, unknown> | null
  if (!d || typeof d !== "object" || d.fuente !== "rockie" || d.v !== 1) return null
  if (d.tipo === "listo") return { tipo: "listo", conectado: d.conectado === true }
  if (d.tipo === "alto" && typeof d.alto === "number" && Number.isFinite(d.alto)) {
    return { tipo: "alto", alto: d.alto }
  }
  if (d.tipo === "abrir-en-grande") return { tipo: "abrir-en-grande" }
  return null
}
