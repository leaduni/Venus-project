// Pestaña Cuaderno: los apuntes del curso en Rockie, dentro de un iframe.
"use client"

import { useEffect, useRef, useState } from "react"
import { ExternalLink, RotateCw } from "lucide-react"
import { ROCKIE_ORIGEN, leerAvisoRockie, mensajeConfig, urlCuaderno } from "@/lib/rockie"

const ESPERA_MS = 15000
// Tope de seguridad: un alto absurdo no debe estirar la página sin fin.
const ALTO_MAXIMO = 4000

interface CuadernoRockieProps {
  codigo?: string | null
  nombre: string
}

export function CuadernoRockie({ codigo, nombre }: CuadernoRockieProps) {
  const iframe = useRef<HTMLIFrameElement>(null)
  const [estado, setEstado] = useState<"cargando" | "listo" | "sin-respuesta">("cargando")
  const [alto, setAlto] = useState(0)
  const [abiertoAparte, setAbiertoAparte] = useState(false)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    if (!codigo) return
    setEstado("cargando")
    setAlto(0)
    setAbiertoAparte(false)

    // Con sesión, Rockie llena el alto que se le da y solo lo repite: hacerle
    // caso dejaría la caja fija al girar el celular o achicar la ventana.
    let conectado = false
    const espera = setTimeout(() => setEstado("sin-respuesta"), ESPERA_MS)

    const alRecibir = (evento: MessageEvent) => {
      const ventana = iframe.current?.contentWindow
      const aviso = leerAvisoRockie(evento, ventana)
      if (!aviso) return

      if (aviso.tipo === "listo") {
        clearTimeout(espera)
        setEstado("listo")
        conectado = aviso.conectado
        if (conectado) setAlto(0)
        ventana?.postMessage(mensajeConfig({ codigo, nombre }), ROCKIE_ORIGEN)
      } else if (aviso.tipo === "alto") {
        if (!conectado) setAlto(Math.min(ALTO_MAXIMO, Math.max(0, Math.round(aviso.alto))))
      } else {
        // Rockie ya abrió su propia pestaña: abrir otra aquí la duplicaría.
        setAbiertoAparte(true)
      }
    }

    window.addEventListener("message", alRecibir)
    return () => {
      clearTimeout(espera)
      window.removeEventListener("message", alRecibir)
    }
  }, [codigo, nombre, intento])

  if (!codigo) {
    return (
      <p className="p-6 rounded-2xl bg-[#121124]/60 border border-[#232045] text-sm text-slate-400">
        Este curso todavía no tiene código, así que no se puede abrir su cuaderno.
      </p>
    )
  }

  return (
    <div className="space-y-2">
      {/* box-content: el borde no debe restarle alto al iframe. */}
      <div
        className="relative box-content min-h-[max(560px,calc(100dvh-10rem))] overflow-hidden rounded-2xl border border-[#232045] bg-[#121124]/60"
        style={{ height: alto || undefined }}
      >
        <iframe
          key={intento}
          ref={iframe}
          src={urlCuaderno({ codigo, nombre })}
          title={`Cuaderno de ${nombre} en Rockie`}
          allow="microphone; clipboard-write"
          className={`absolute inset-0 h-full w-full border-0 ${estado === "listo" ? "" : "invisible"}`}
        />

        {estado === "cargando" && (
          <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#ec4899]" />
            <p className="text-sm text-slate-400">Abriendo tu cuaderno...</p>
          </div>
        )}

        {estado === "sin-respuesta" && (
          <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="text-sm text-slate-300">Rockie no respondió. Revisa tu conexión e inténtalo de nuevo.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => setIntento((n) => n + 1)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] hover:opacity-90 transition-all"
              >
                <RotateCw className="w-4 h-4" />
                Reintentar
              </button>
              <a
                href={ROCKIE_ORIGEN}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-300 bg-[#1a1735]/80 border border-[#2b2654] hover:bg-[#231f47] transition-all"
              >
                <ExternalLink className="w-4 h-4" />
                Abrir Rockie
              </a>
            </div>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-500" aria-live="polite">
        {abiertoAparte
          ? "Tu cuaderno se abrió en otra pestaña."
          : "Tus apuntes se guardan en tu cuenta de Rockie. Venus no los ve."}
      </p>
    </div>
  )
}
