// Rockie de mentira para probar la pestaña Cuaderno sin internet ni cuenta.
// Imita el protocolo real de https://rockie.plus/embed/cuaderno: avisa «listo»,
// «alto» y «abrir-en-grande», y recibe curso, nombre, tema e idioma.
// No guarda nada: lo que se escribe se queda en la página.
//
//   node scripts/rockie-simulado.mjs            (puerto 5403)
//   y en frontend/.env.local: NEXT_PUBLIC_ROCKIE_URL=http://localhost:5403
import { createServer } from "node:http"

const PUERTO = Number(process.env.PORT || 5403)
const VENUS = process.env.VENUS_ORIGEN || "http://localhost:3000"

const pagina = `<!doctype html>
<html lang="es"><meta charset="utf-8"><title>Rockie simulado</title>
<style>
  * { box-sizing: border-box }
  body { margin: 0; font: 16px/1.5 system-ui, sans-serif; background: #fff; color: #1d1b2e }
  body.oscuro { background: #15141f; color: #ecebf5 }
  #raiz { display: flex; flex-direction: column }
  #raiz.dentro { height: 100dvh }
  header { display: flex; align-items: center; gap: 12px; padding: 10px 16px; border-bottom: 1px solid #8884 }
  header b { flex: 1 } small { opacity: .65 }
  button { font: inherit; font-size: 14px; padding: 6px 14px; border: 1px solid #8886; border-radius: 99px; background: none; color: inherit; cursor: pointer }
  #entrar { display: grid; place-items: center; gap: 12px; padding: 48px 16px; text-align: center }
  textarea { flex: 1; padding: 20px; border: 0; outline: 0; resize: none; font: inherit; background: none; color: inherit }
  footer { padding: 8px 16px; border-top: 1px solid #8884 }
</style>
<div id="raiz">
  <div id="entrar"><b id="titulo"></b><p>Rockie simulado: aquí iría la entrada con tu cuenta.</p><button id="b-entrar">Entrar</button></div>
</div>
<script>
  const VENUS = ${JSON.stringify(VENUS)}
  const raiz = document.getElementById("raiz")
  const p = new URLSearchParams(location.search)
  const cfg = { curso: p.get("curso"), nombre: p.get("nombre"), tema: p.get("tema"), idioma: p.get("idioma") }
  let recibido = "nada todavía"
  const avisar = (m) => parent.postMessage({ fuente: "rockie", v: 1, ...m }, VENUS)
  const pintar = () => {
    document.body.className = cfg.tema
    const t = document.getElementById("titulo"); if (t) t.textContent = cfg.nombre
    const pie = document.getElementById("pie"); if (pie) pie.textContent = "Mensaje de Venus: " + recibido
  }
  addEventListener("message", (e) => {
    if (e.origin !== VENUS || e.source !== parent || e.data?.fuente !== "venus" || e.data.v !== 1 || e.data.tipo !== "config") return
    for (const k of Object.keys(cfg)) if (k in e.data) cfg[k] = e.data[k]
    recibido = Object.keys(cfg).map((k) => k + "=" + cfg[k]).join(", ")
    pintar()
  })
  document.getElementById("b-entrar").onclick = () => {
    raiz.className = "dentro"
    raiz.innerHTML = '<header><b id="titulo"></b><button id="grande">Abrir en Rockie completo</button></header>' +
      '<textarea aria-label="Apuntes" placeholder="Escribe tus apuntes..."></textarea><footer><small id="pie"></small></footer>'
    document.getElementById("grande").onclick = () => { open(location.origin + "/completo", "_blank", "noopener"); avisar({ tipo: "abrir-en-grande" }) }
    pintar()
    avisar({ tipo: "listo", conectado: true })
  }
  new ResizeObserver(() => avisar({ tipo: "alto", alto: Math.ceil(raiz.getBoundingClientRect().height) })).observe(raiz)
  pintar()
  avisar({ tipo: "listo", conectado: false })
</script></html>`

createServer((req, res) => {
  const ruta = req.url.split("?")[0]
  res.setHeader("Content-Type", "text/html; charset=utf-8")
  if (ruta === "/embed/cuaderno") {
    res.setHeader("Content-Security-Policy", `frame-ancestors ${VENUS}`)
    return res.end(pagina)
  }
  if (ruta === "/completo") return res.end("<!doctype html><title>Rockie completo</title><h1>Rockie completo (simulado)</h1>")
  res.statusCode = 404
  res.end("No existe")
}).listen(PUERTO, () => console.log(`Rockie simulado en http://localhost:${PUERTO} (acepta a ${VENUS})`))
