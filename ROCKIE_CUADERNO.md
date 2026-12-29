# Pestaña Cuaderno (Rockie en Venus)

Cada curso suma una pestaña **Cuaderno**, al lado de «Mis evaluaciones». Adentro va Rockie en un iframe, abierto en el cuaderno de ese curso. El estudiante entra con su cuenta de Rockie y sus apuntes se guardan ahí. Venus no recibe ni guarda ninguna nota.

Estado: propuesta en la rama `rockie-cuaderno`. No toca el backend, la base de datos ni las dependencias.

## Qué cambia

| Archivo | Cambio |
|---|---|
| `frontend/components/learning-path.tsx` | La pestaña nueva. Usa el ancho completo, y al cambiar de pestaña el iframe se oculta en vez de cerrarse, para no cortar lo que se está escribiendo. |
| `frontend/components/learning-path/cuaderno-rockie.tsx` | El iframe, la espera, el error con «Reintentar» y el alto. |
| `frontend/lib/rockie.ts` | El contrato con Rockie: dirección y mensajes. |
| `frontend/next.config.mjs` | Dos permisos, explicados abajo. |
| `frontend/.env.example` | `NEXT_PUBLIC_ROCKIE_URL`, opcional. |
| `frontend/__tests__/cuaderno-rockie.test.tsx` | 10 pruebas del contrato y de la pestaña. |
| `scripts/rockie-simulado.mjs` | Un Rockie de mentira para probar en local. |

El iframe se carga recién cuando el estudiante abre la pestaña. Antes de eso, Venus no le pide nada a Rockie.

## Los dos cambios de seguridad

1. **`frame-src https://rockie.plus`** en el CSP. Sin `frame-src` se aplica `default-src 'self'`, que bloquea cualquier iframe de otro sitio. Ahora Venus puede mostrar solo a Rockie.
2. **`microphone=(self "https://rockie.plus")`** en Permissions-Policy. Antes el micrófono estaba apagado para todos (`microphone=()`), y así no se puede dictar un apunte. `self` es obligatorio: un iframe no puede recibir un permiso que la página que lo contiene no tiene. El navegador igual le pide permiso al estudiante.

El resto queda igual. `frame-ancestors 'none'` y `X-Frame-Options: DENY` siguen: nadie puede meter a Venus en un iframe. La cámara y la ubicación siguen apagadas.

En desarrollo (`npm run dev`) se suma el origen de `NEXT_PUBLIC_ROCKIE_URL`. En un build de producción solo vale `https://rockie.plus`, aunque la variable diga otra cosa.

## Qué se dicen Venus y Rockie

La dirección es `https://rockie.plus/embed/cuaderno?curso=BMA01_IND&nombre=Cálculo Diferencial&tema=oscuro&idioma=es`.

| Sentido | Mensaje | Para qué |
|---|---|---|
| Venus a Rockie | `config`: curso, nombre, tema, idioma | Saber qué cuaderno abrir y cómo verse. Sale cuando Rockie avisa «listo». |
| Rockie a Venus | `listo` | Ya cargó. Venus quita la pantalla de espera. |
| Rockie a Venus | `alto` | Cuánto mide la pantalla de entrada, en píxeles. Con sesión iniciada, el alto lo pone Venus. |
| Rockie a Venus | `abrir-en-grande` | Rockie ya abrió su propia pestaña. Venus solo lo avisa, no abre otra. |

Venus ignora cualquier mensaje que no venga del origen de Rockie y de ese mismo iframe. No se envía nada del estudiante: ni nombre, ni correo, ni código UNI, ni sesión.

## Cómo probarlo

Con el backend y Supabase que ya usan, en dos terminales:

```bash
node scripts/rockie-simulado.mjs
```

```bash
# en frontend/.env.local: NEXT_PUBLIC_ROCKIE_URL=http://localhost:5403
cd frontend
npm install
npm run dev
```

Abran `http://localhost:3000`, entren a un curso y toquen **Cuaderno**. El Rockie simulado muestra abajo el mensaje que recibió de Venus. Usen `localhost` y no `127.0.0.1`: los orígenes tienen que coincidir.

Pruebas automáticas: `cd frontend && npm test`.

Lo que ya se probó:
- En Chromium, en computadora y en tamaño celular, contra el Rockie simulado.
- La pantalla de entrada, contra el código real de `/embed/cuaderno` en local.
- El build de producción.

Lo que falta probar: entrar con una cuenta real de Rockie dentro de Venus, y hacerlo en Safari y Firefox.

## Qué falta decidir o hacer

**Rockie**
- Publicar `https://rockie.plus/embed/cuaderno`. Hasta entonces, la pestaña en producción mostraría «Rockie no respondió». No conviene publicar esta rama antes.

**LEAD**
1. **Aprobar los dos cambios de seguridad.**
2. **Confirmar los dominios.** Rockie acepta hoy solo a `https://venus.leaduni.org`. Si tienen un sitio de pruebas u otro dominio, hay que pasarle la dirección exacta a Rockie para que lo agregue.
3. **Decidir qué hacer con el sufijo de carrera del código de curso.** Venus manda `cursos.code` tal cual. Es el dato estable: es único y las semillas lo usan como llave, mientras que el `id` numérico puede cambiar de una base a otra. Pero lleva la carrera pegada: `BMA01_IND` y `BMA01_SIS` serían dos cuadernos distintos aunque el curso de la UNI sea el mismo.
   - **Dejarlo así:** nada que hacer. Quien cambia de carrera empieza un cuaderno nuevo en ese curso.
   - **Quitar el sufijo y mandar `BMA01`:** un solo cuaderno por curso. Hay que confirmar que el mismo código signifique el mismo curso en todas las carreras.

   Conviene decidirlo antes de publicar: cambiarlo después separaría a los estudiantes de los cuadernos que ya tengan.
