<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=220&section=header&text=Univia%20%C2%B7%20Venus&fontSize=64&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Tu%20malla%20curricular%2C%20por%20fin%20con%20GPS&descAlignY=60&descSize=20" alt="Univia Venus banner" width="100%"/>

<a href="https://github.com/">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=1200&color=7C3AED&center=true&vCenter=true&width=700&lines=Estudia+con+ruta%2C+no+a+ciegas+%F0%9F%A7%AD;Un+tutor+de+IA+que+conoce+tus+s%C3%ADlabos+%F0%9F%A4%96;Practica+con+ex%C3%A1menes+reales+y+c%C3%B3digo+en+vivo+%F0%9F%A7%AA;Hecho+por+estudiantes+de+la+UNI%2C+para+estudiantes+%F0%9F%9A%80" alt="Typing animation"/>
</a>

<br/>

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_+_pgvector-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

<br/>

<a href="https://canva.link/nm43easc2l82vnz">
  <img src="https://img.shields.io/badge/%F0%9F%8E%A4_Ver_el_Pitch_Deck-Canva-7D2AE8?style=for-the-badge&labelColor=1f1f1f" alt="Ver el pitch deck"/>
</a>

</div>

---

## ✨ ¿Qué es Univia?

Entrar a la universidad es fácil; **saber qué estudiar, en qué orden y con qué material** es lo difícil.

**Univia** (nombre interno: *Venus*) es una plataforma de orientación académica que convierte la malla curricular de la UNI en un camino claro y personalizado:

- 🗺️ Ves tu **malla** y tu avance de un vistazo.
- 📚 Cada curso se convierte en una **ruta semanal** basada en su sílabo real.
- 🤖 Un **asistente de IA** responde tus dudas usando el material de tus cursos, no inventando.
- 🧪 Practicas con **evaluaciones generadas por IA**, exámenes pasados y hasta **código que se ejecuta en vivo**.

> *Menos tiempo preguntando "¿y ahora qué estudio?", más tiempo aprendiendo.*

---

## 🎯 El problema y nuestra solución

| 😵 Antes | 🌟 Con Univia |
|---|---|
| Sílabos en PDF dispersos | Ruta de aprendizaje semana a semana |
| Exámenes viejos perdidos en chats y carpetas | Banco de exámenes centralizado |
| Dudas sin respuesta a las 11 pm | Asistente de IA que responde con tu material |
| No saber cuánto avanzaste | Dashboard y malla con progreso visual |
| Estudiar solo | Foro, mensajes, ranking y gamificación |

---

## 🧩 Funcionalidades

<table>
<tr>
<td width="50%" valign="top">

### 🗺️ Malla curricular dinámica
Cursos aprobados, en curso y pendientes, con visualización interactiva en formato grafo.

### 📈 Dashboard personal
Tu progreso, estadísticas y próximos pasos en una sola pantalla.

### 🧭 Onboarding guiado
Eliges carrera y ciclo, cargas tus cursos y listo.

### 📅 Agenda y horarios
Organiza tu semana académica.

</td>
<td width="50%" valign="top">

### 🤖 Chatbot con IA (RAG)
Responde con base en sílabos y material real de cada curso.

### 📝 Evaluaciones inteligentes
Opción múltiple, V/F y retroalimentación con IA para reforzar lo que falló.

### 💻 Práctica de código
Ejercicios de programación evaluados al instante con Judge0.

### 🏆 Comunidad y gamificación
Foro, mensajes directos y ranking para motivarte.

</td>
</tr>
</table>

### 🔑 Tu clave, tu control (BYOK)

Si la cuota compartida de IA se satura en horas pico, puedes **traer tu propia clave gratuita de Google AI Studio**. Se envía solo por cabecera segura, **no se guarda en la base de datos** y no se escribe en logs.

---

## 🏗️ Arquitectura

```mermaid
flowchart LR
    U(["👩‍🎓 Estudiante"]) --> FE["🖥️ Frontend<br/>Next.js + TypeScript<br/>Tailwind + shadcn/ui"]

    FE -- "Login" --> AUTH["🔐 Supabase Auth"]
    FE -- "REST / JSON" --> API["⚙️ Backend<br/>FastAPI (Python)"]

    API --> DB[("🗄️ Supabase<br/>PostgreSQL + pgvector")]
    API --> RAG["🧠 Motor RAG<br/>búsqueda semántica + reranking"]
    API --> J0["🧪 Judge0<br/>ejecución segura de código"]

    RAG --> DB
    RAG --> LLM["✨ Modelos de IA<br/>Gemini · Claude"]

    ING["📥 Ingesta de sílabos<br/>y exámenes (PDF → texto → vectores)"] --> DB

    classDef front fill:#7C3AED,stroke:#4C1D95,color:#fff;
    classDef back fill:#0EA5E9,stroke:#075985,color:#fff;
    classDef data fill:#10B981,stroke:#065F46,color:#fff;
    classDef ai fill:#F59E0B,stroke:#92400E,color:#fff;
    class FE front;
    class API,J0 back;
    class DB,AUTH,ING data;
    class RAG,LLM ai;
```

### Dicho fácil

1. **Frontend**: lo que ves y tocas. Rápido, bonito y adaptable al celular.
2. **Backend**: el cerebro que valida tu sesión, guarda tu progreso y coordina todo.
3. **Base de datos**: guarda tu perfil, tus cursos y también el *significado* del material de estudio (vectores).
4. **RAG**: cuando preguntas algo, primero **busca en los sílabos y exámenes** y luego deja que la IA redacte la respuesta. Así responde con tu material y no con suposiciones.
5. **Judge0**: corre el código de tus ejercicios en un entorno aislado y seguro.

---

## 🛠️ Stack tecnológico

| Capa | Tecnologías |
|---|---|
| 🖥️ Frontend | Next.js 16 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui, GSAP, React Flow |
| ⚙️ Backend | FastAPI, Python 3.11+, Pydantic, Uvicorn (multi-worker) |
| 🗄️ Datos | Supabase (Auth + PostgreSQL), pgvector |
| 🤖 IA | Gemini, Claude, RAG propio con caché y tolerancia a fallos |
| 🧪 Código | Judge0 |
| 📦 Infra | Docker & Docker Compose |

---

## 📂 Estructura del proyecto

```text
univia-project/
├── 🖥️  frontend/                # App Next.js (dashboard, malla, foro, chatbot…)
├── ⚙️  backend/                 # API FastAPI (routers, RAG, chatbot, evaluaciones)
├── 🗄️  base_de_datos/           # Esquemas SQL, semillas y SQL del RAG
├── 📥 ingesta_silabos/         # Pipeline de sílabos y exámenes
├── 🧪 motor_ejecucion_codigo/  # Infraestructura Judge0
├── 📚 docs/ · documentacion/   # Arquitectura, ADRs, manuales y marca
├── 🎓 mallas_curriculares/     # Mallas de referencia
└── 🚀 iniciar.bat              # Arranque rápido (Windows)
```

---

## 🚀 Puesta en marcha

```bash
# 1) Frontend
cd frontend
npm install

# 2) Backend
cd ../backend
pip install -r requirements.txt
```

Configura tus variables de entorno (**nunca** subas claves al repositorio):

```bash
# backend/.env
SUPABASE_URL="..."
SUPABASE_ANON_KEY="..."
GEMINI_INGEST_API_KEY="..."
CLAUDE_GEN_API_KEY="..."

# frontend/.env.local
NEXT_PUBLIC_SUPABASE_URL="..."
NEXT_PUBLIC_SUPABASE_ANON_KEY="..."
NEXT_PUBLIC_API_URL="http://localhost:8000"
```

Levanta los servicios:

```bash
# Backend (Docker, recomendado)
cd backend && docker compose up --build

# o en local
uvicorn app.main:app --reload      # desde backend/
npm run dev                        # desde frontend/
```

En Windows basta con ejecutar `iniciar.bat` desde la raíz.
La documentación interactiva de la API queda en **`http://localhost:8000/docs`**.

---

## 🎤 Pitch Deck

<div align="center">

### 👉 [**Mira la presentación completa en Canva**](https://canva.link/nm43easc2l82vnz) 👈

<a href="https://canva.link/nm43easc2l82vnz">
  <img src="https://img.shields.io/badge/Abrir_Pitch_Deck-%E2%96%B6-7D2AE8?style=for-the-badge&logo=canva&logoColor=white" alt="Abrir pitch deck"/>
</a>

</div>

---

## 🗺️ Hoja de ruta

- [x] Malla curricular visual y dashboard
- [x] Registro, onboarding y autenticación con Supabase
- [x] Backend FastAPI con datos reales
- [x] Chatbot con RAG sobre sílabos y exámenes
- [x] Evaluaciones con IA y retroalimentación
- [x] Foro, mensajes, ranking y gamificación
- [ ] Validación de prerrequisitos al matricular
- [ ] Gestión completa de perfil
- [ ] Más carreras y facultades

Detalle completo en [`ROADMAP.md`](./ROADMAP.md).

---

## 📖 Documentación

| Documento | Para qué sirve |
|---|---|
| [`GUIA_EJECUCION.md`](./GUIA_EJECUCION.md) | Instalación y ejecución paso a paso |
| [`ROADMAP.md`](./ROADMAP.md) | Estado y próximos pasos |
| [`docs/ARQUITECTURA_SISTEMA_RAG.md`](./docs/ARQUITECTURA_SISTEMA_RAG.md) | Cómo funciona el RAG por dentro |
| [`OPTIMIZACION_VENUS.md`](./OPTIMIZACION_VENUS.md) | Rendimiento y mejoras |
| [`REDISENO_BYOK_PLAN.md`](./REDISENO_BYOK_PLAN.md) | Diseño y seguridad del flujo BYOK |

---

<div align="center">

**Hecho con 💜 por estudiantes de la UNI, para estudiantes.**

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=100&section=footer" width="100%" alt="footer"/>

</div>
