# Jóvenes: retos, puntos y ranking anual

Aplicación web con dos interfaces (joven y comité). Backend en **FastAPI**, frontend en **React (.jsx) + Vite**.

Índice: [1. Arquitectura](#1-arquitectura) · [2. Modelo de datos](#2-modelo-de-datos) · [3. API](#3-api-rest) · [4. Cómo funciona el código](#4-cómo-funciona-el-código) · [5. Instalación desde cero](#5-instalación-desde-cero-en-vs-code) · [6. Probar el flujo](#6-probar-el-flujo-completo) · [7. Problemas comunes](#7-problemas-comunes) · [8. Usuarios reales](#8-usuarios-reales) · [9. Antes de publicar](#9-antes-de-publicarlo-para-la-iglesia)

---

## 1. Arquitectura

```
Celular / PC ──▶ React (Vite, puerto 5173) ──/api──▶ FastAPI (puerto 8000) ──▶ SQLite / PostgreSQL
```

**Por qué FastAPI:** valida automáticamente los datos con tipos, genera documentación interactiva en `/docs`
y es ligero. Django traería un panel de administración que aquí no hace falta, porque el comité tiene su
propia interfaz. Flask obligaría a armar la validación a mano.

**Por qué `bcrypt` directo y no `passlib`:** `passlib` dejó de mantenerse y falla con las versiones
recientes de `bcrypt`. La seguridad del hash es la misma.

```
iglesia-jovenes/
├── backend/
│   ├── app/
│   │   ├── main.py          # arranque de la API
│   │   ├── config.py        # variables de entorno (.env)
│   │   ├── database.py      # conexión y fechas en UTC
│   │   ├── models.py        # tablas
│   │   ├── schemas.py       # validación de entradas y salidas
│   │   ├── security.py      # bcrypt y JWT
│   │   ├── deps.py          # permisos por rol
│   │   ├── services/        # reglas de negocio: points.py, ranking.py
│   │   └── routers/         # auth, challenges, submissions, ranking, committee, posts
│   ├── tests/               # pruebas automáticas
│   ├── create_committee.py  # crear cuentas del comité
│   ├── seed.py              # datos de prueba
│   ├── requirements*.txt
│   └── .env.example
└── frontend/
    ├── vite.config.js       # proxy /api → backend
    └── src/
        ├── main.jsx, App.jsx        # arranque y rutas protegidas
        ├── api/                     # client.js, useFetch.js
        ├── context/AuthContext.jsx  # sesión
        ├── components/              # Layout, piezas comunes
        ├── pages/                   # Login, Register, Ranking, Account
        │   ├── youth/               # Dashboard, Challenges, Wall
        │   └── committee/           # Panel, ManageChallenges, Review, Points, Users
        ├── theme/                   # colores, letras, nombres, menús (ver APARIENCIA.md)
        └── styles/                  # un archivo de estilos por zona
```

## 2. Modelo de datos

| Tabla | Campos principales | Relaciones |
|---|---|---|
| `users` | username, email, password_hash, full_name, birth_date, phone, neighborhood, guardian_name, guardian_phone, consented_at, guardian_verified, group_name, role, annual_points, is_active, token_version | |
| `cycles` | name, is_active, started_at, closed_at | temporada del ranking |
| `challenges` | title, description, points, challenge_type, evidence_type, is_active, due_date | |
| `submissions` | response_text, evidence_url, status, awarded_points, review_note, reviewed_by, reviewed_at | user, challenge, cycle |
| `point_logs` | points_delta, reason, source, created_by, created_at | user, cycle, submission |
| `posts` | title, body | muro de novedades |

Cambios respecto a tu propuesta, y para qué sirven:

- **`cycles`**: cerrar el año no borra nada. Se abre un ciclo nuevo en cero y los anteriores se pueden consultar.
- **`point_logs` como libro contable**: cada punto tiene motivo y autor. `annual_points` es solo el total del ciclo actual.
- **`evidence_type`**: define si el reto pide texto, enlace o confirmación.
- **`token_version`**: al resetear una clave se cierran las sesiones abiertas.
- **`posts`**: el muro. El check-in de asistencia se hace con un reto de tipo *confirmación*.

### Reglas del sistema

1. El registro público siempre crea un `joven`. Las cuentas `comite` se crean desde la terminal.
2. Cada joven envía un reto **una vez por ciclo**. Si se rechaza, puede corregirlo y reenviarlo.
   Para un reto que se repite cada semana, el comité crea uno nuevo cada semana.
3. Un envío solo se puede aprobar una vez, aunque dos líderes pulsen el botón a la vez.
4. Un ajuste manual no puede dejar a nadie con puntos negativos.
5. Un reto con envíos no se elimina; se desactiva.
6. No se puede cerrar un ciclo con envíos pendientes. Los retos que sigan activos vuelven a estar disponibles en el nuevo, así que desactiva antes los que no quieras repetir.
7. Los empates comparten posición (1, 1, 3).

## 3. API REST

Documentación interactiva: <http://127.0.0.1:8000/docs> (botón *Authorize*: pega el `access_token` que devuelve el login).

| Método y ruta (prefijo `/api`) | Quién | Para qué |
|---|---|---|
| GET `/auth/register-config` · POST `/auth/register`, `/auth/login` | público | crear cuenta, entrar |
| GET `/auth/me` · POST `/auth/change-password` | con sesión | mi cuenta |
| GET `/ranking?cycle_id=` · `/cycles` · `/posts` | con sesión | ranking, ciclos, muro |
| GET `/challenges` · POST `/challenges/{id}/submit` | joven | ver y enviar retos |
| GET `/me/dashboard` · `/me/points` | joven | mi resumen e historial |
| GET `/committee/stats` | comité | métricas |
| GET, POST `/committee/challenges` · PUT, DELETE `/{id}` | comité | gestionar retos |
| GET `/committee/submissions` · POST `/{id}/approve`, `/{id}/reject` | comité | revisar evidencias |
| POST `/committee/points` · GET `/committee/point-logs` | comité | puntos manuales e historial |
| GET `/committee/users` · POST `/{id}/reset-password` · PATCH `/{id}/active`, `/{id}/guardian` | comité | usuarios |
| POST `/committee/cycles/close` | comité | cerrar el año |
| POST `/committee/posts` · DELETE `/{id}` | comité | muro |

## 4. Cómo funciona el código

Recorrido de **"un joven envía un reto y gana puntos"**:

1. `Challenges.jsx` muestra cada reto y su formulario según `evidence_type`.
2. `api/client.js` envía la petición con el token en la cabecera `Authorization`.
3. `deps.py` valida el token y el rol leyendo el usuario de la base de datos.
4. `schemas.py` valida los datos (por ejemplo, solo acepta enlaces `http/https`).
5. `routers/challenges.py` comprueba que el reto esté activo y crea el envío `pending`.
6. El comité lo ve en `Review.jsx` y pulsa *Aprobar*.
7. `routers/submissions.py` lo marca `approved` solo si seguía pendiente.
8. `services/points.py` escribe en `point_logs` y suma a `annual_points` en la misma transacción.
9. `services/ranking.py` ordena y el ranking se actualiza.

Para agregar una función nueva sigue ese orden: modelo → esquema → router → página → ruta en `App.jsx`.

## 5. Instalación desde cero en VS Code

### 5.1 Programas necesarios

| Programa | Versión | Comprobar |
|---|---|---|
| [VS Code](https://code.visualstudio.com) | actual | |
| [Python](https://www.python.org/downloads/) (en Windows marca **Add python.exe to PATH**) | 3.11 o superior | `python --version` |
| [Node.js](https://nodejs.org) LTS | 20.19+ o 22.12+ | `node --version` |

Extensiones útiles de VS Code: **Python** (Microsoft) y **ES7+ React snippets** (opcional).

### 5.2 Abrir el proyecto

1. Descomprime `iglesia-jovenes.zip`.
2. En VS Code: **Archivo → Abrir carpeta** → `iglesia-jovenes`.
3. **Terminal → Nuevo terminal**.

<details>
<summary><b>¿Prefieres crear todo a mano, sin el zip?</b></summary>

```bash
mkdir iglesia-jovenes
cd iglesia-jovenes
mkdir backend
mkdir backend/app
mkdir backend/app/routers
mkdir backend/app/services
mkdir backend/tests
npm create vite@latest frontend -- --template react
cd frontend
npm install react-router-dom
```

Después crea cada archivo del árbol de la sección 1 y copia su contenido desde el zip, en este orden:
`requirements.txt`, `.env.example`, `config.py`, `database.py`, `models.py`, `schemas.py`, `security.py`,
`deps.py`, `services/`, `routers/`, `main.py`, los `__init__.py` (vacíos) y los scripts.
En el frontend, reemplaza `src/`, `index.html` y `vite.config.js` por los del zip.
Luego sigue desde 5.3.

</details>

### 5.3 Backend: entorno virtual

Un entorno virtual es una carpeta (`.venv`) con las librerías de este proyecto, separadas de las del sistema.

**Windows (PowerShell)**

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
copy .env.example .env
python -c "import secrets; print(secrets.token_hex(32))"
```

**macOS / Linux**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
python -c "import secrets; print(secrets.token_hex(32))"
```

Copia la clave que imprimió el último comando, abre `backend/.env` y pégala así: `SECRET_KEY=la_clave`.
La terminal debe mostrar `(.venv)` al inicio. En VS Code: `Ctrl+Shift+P` → **Python: Select Interpreter** → el de `.venv`.

### 5.4 Crear datos y arrancar

Elige **una** opción:

```bash
python seed.py              # para probar: usuarios y retos de ejemplo
python create_committee.py  # para uso real: tu cuenta del comité
```

```bash
uvicorn app.main:app --reload
```

Deja esta terminal abierta. Comprueba <http://127.0.0.1:8000/api/health>.

### 5.5 Frontend

Abre una **segunda terminal** (botón `+`):

```bash
cd frontend
npm install
npm run dev
```

Abre <http://localhost:5173>.

### 5.6 Probar desde el celular

Con el celular en la misma red wifi, arranca el frontend con `npm run dev -- --host`
y abre en el celular la dirección **Network** que aparece (por ejemplo `http://192.168.1.20:5173`).
Si Windows pregunta por el firewall, permite el acceso en redes privadas. Hazlo solo en una red de confianza.

### 5.7 Las siguientes veces

Terminal 1: `cd backend`, activar `.venv`, `uvicorn app.main:app --reload`.
Terminal 2: `cd frontend`, `npm run dev`.

## 6. Probar el flujo completo

Con `python seed.py`, la clave de todos es `Prueba1234`: `comite`, `ana`, `luis`, `sara`.
Usa una ventana normal para el joven y una **de incógnito** para el comité.

| # | Quién | Acción | Resultado esperado |
|---|---|---|---|
| 1 | nuevo joven | *Crea tu cuenta* (3 pasos) | entra al inicio con 0 puntos |
| 2 | joven | Retos → responder *Lee Juan 15* | estado *Enviado / pendiente* |
| 3 | comité | Revisar → *Aprobar* | el envío desaparece de la lista |
| 4 | joven | Inicio y Ranking | 30 puntos |
| 5 | comité | Puntos → elegir jóvenes, +15, motivo | queda en el historial |
| 6 | comité | Retos → crear, editar, desactivar | el joven solo ve los activos |
| 7 | comité | Jóvenes → *Resetear clave* | muestra una clave temporal |
| 8 | comité | Jóvenes → *Cerrar ciclo* | todos en 0; el ciclo anterior sigue en Ranking |

**Pruebas automáticas** (en `backend`, con `.venv` activo; usan una base aparte):

```bash
python -m pytest
```

## 7. Problemas comunes

| Síntoma | Solución |
|---|---|
| PowerShell: "la ejecución de scripts está deshabilitada" | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` y vuelve a activar |
| `python` no se reconoce | prueba `py` (Windows) o `python3`; reinstala marcando *Add to PATH* |
| Error de `secret_key` al arrancar | falta `.env` o la clave tiene menos de 32 caracteres; ejecuta desde `backend` |
| "Ocurrió un error" o no carga el login | el backend no está corriendo en el puerto 8000 |
| `ModuleNotFoundError` | el `.venv` no está activo |
| Quiero empezar de cero (solo en desarrollo) | detén el backend y borra `backend/jovenes.db` |

## 8. Usuarios reales

### Actualizar desde la primera versión
1. Detén backend y frontend (`Ctrl+C`).
2. Extrae el zip nuevo **encima** de tu carpeta `iglesia-jovenes` y acepta reemplazar. Tu `.env` se conserva.
3. En `backend/.env` agrega una línea con el código que repartirán: `INVITE_CODE=EligeTuCodigo`
4. En `backend`, con `.venv` activo: `ren jovenes.db jovenes-prueba.db` (macOS/Linux: `mv`).
   La base cambió de estructura y así empiezas limpio.
5. `python create_committee.py` (sin `seed.py`) y `uvicorn app.main:app --reload`
6. En `frontend`: `npm install` y `npm run dev`

### Personalizar
- Colores, letras, logo, nombres y menús: ver [APARIENCIA.md](APARIENCIA.md).
- Texto de tratamiento de datos: `frontend/src/pages/Privacy.jsx`. Es un **borrador**; revísenlo antes de usarlo.

### Registro y menores
El registro pide fecha de nacimiento y celular; a los menores de 18, además, los datos del acudiente.
La casilla del formulario no prueba que el acudiente autorizó: pidan la autorización firmada y márquenla
en **Jóvenes → Ver datos**.

## 9. Antes de publicarlo para la iglesia

- **PostgreSQL:** `pip install -r requirements-postgres.txt` y cambia `DATABASE_URL` en `.env`.
- **HTTPS obligatorio**, una `SECRET_KEY` nueva y **nunca** ejecutar `seed.py` en producción.
- **Frontend:** `npm run build` genera `dist/`. El servidor web debe entregar esos archivos, devolver
  `index.html` en cualquier ruta y reenviar `/api` al backend.
- **Cambios de tablas:** la app crea las tablas que faltan, pero no modifica las existentes. Cuando ya haya datos reales, agrega [Alembic](https://alembic.sqlalchemy.org).
- **Copias de seguridad** periódicas de la base de datos.
- **Menores de edad:** pidan autorización a los padres, recojan solo lo necesario y revisen la ley de protección de datos de su país (en Colombia, la Ley 1581 de 2012). El ranking muestra nombres a todos los usuarios registrados.
- **Código de invitación:** definan `INVITE_CODE` en `.env`; si queda vacío, cualquiera con el enlace puede registrarse.

### Ideas para después
Subir fotos directamente, retos recurrentes automáticos, insignias, instalar como app (PWA).
