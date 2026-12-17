# APP GRUPOJAVAL

Aplicación web para gestionar trabajadores y administrar procesos de sufragio interno. Permite consultar comicios y candidaturas, registrar votos por DNI y visualizar los resultados con indicadores y gráficos.

## Funcionalidades

- Gestión de trabajadores: crear, consultar, actualizar y eliminar personas.
- Consulta de comicios y candidaturas con sus propuestas.
- Registro de sufragio mediante DNI.
- Restricción de un voto por persona y por comicio.
- Resumen de resultados con participación, votos emitidos y gráficos.
- Validación de datos y respuestas de error desde la API.

## Tecnologías

- Node.js
- Express 5
- MySQL
- Knex.js
- JavaScript, HTML y CSS
- Bootstrap 5
- Bootstrap Icons
- Chart.js
- dotenv

## Requisitos

- Node.js 18 o superior.
- MySQL 8 o compatible.
- npm.

## Configuración

1. Instala las dependencias:

```bash
npm install
```

2. Crea la base de datos en MySQL:

```sql
CREATE DATABASE GRUPOJAVAL CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
```

3. Crea un archivo `.env` en la raíz del proyecto a partir del ejemplo:

```bash
Copy-Item .env.example .env
```

Luego configura las variables necesarias:

```env
DB_HOST=
DB_PORT=
DB_USER=
DB_PASSWORD=
DB_NAME=
PORT=
```

Las variables `DB_HOST`, `DB_USER` y `DB_NAME` son obligatorias. `DB_PORT` tiene como valor predeterminado `3306` cuando se obtiene desde el archivo de configuración y `PORT` utiliza `3000` si no se define.

4. Ejecuta las migraciones:

```bash
npm run migrate
```

5. Opcionalmente, carga los datos iniciales:

```bash
npm run seed
```

Las semillas crean comicios de ejemplo y 30 personas de ejemplo. No crean candidaturas ni votos.

## Ejecución

Modo normal:

```bash
npm start
```

Modo de desarrollo:

```bash
npm run dev
```

Abre `http://localhost:3000` en el navegador.

## Base de datos

El esquema está compuesto por las siguientes tablas:

| Tabla | Descripción |
|---|---|
| `personas` | Trabajadores, DNI u otro documento, datos personales y tipo de contrato. |
| `procesos` | Comicios electorales, periodo y horario de elección. |
| `candidatos` | Candidaturas asociadas a una persona y un proceso. |
| `propuestas` | Propuestas pertenecientes a una candidatura. |
| `votos` | Voto asociado a un proceso, persona y candidato. |

La combinación `proceso_id + persona_id` impide registrar más de un voto por persona en el mismo comicio.

## Comandos disponibles

| Comando | Acción |
|---|---|
| `npm start` | Inicia el servidor. |
| `npm run dev` | Inicia el servidor en modo desarrollo con recarga. |
| `npm run migrate` | Aplica las migraciones pendientes. |
| `npm run migrate:rollback` | Revierte todas las migraciones. |
| `npm run seed` | Ejecuta las semillas. |
| `npm run db:reset` | Revierte migraciones, las vuelve a aplicar y ejecuta las semillas. |

## API

### Trabajadores

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/personas` | Lista los trabajadores. |
| `POST` | `/api/personas` | Crea un trabajador. |
| `PUT` | `/api/personas/:id` | Actualiza un trabajador. |
| `DELETE` | `/api/personas/:id` | Elimina un trabajador sin relaciones electorales. |

### Equipos y comicios

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/equipos/procesos` | Lista los comicios disponibles. |
| `GET` | `/api/equipos/procesos/:id` | Obtiene un comicio y sus candidaturas. |

### Sufragio

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/sufragio/:dni` | Consulta los comicios activos y el estado de voto del DNI. |
| `POST` | `/api/sufragio/votos` | Registra un voto. |

Ejemplo del cuerpo para registrar un voto:

```json
{
  "dni": "71234501",
  "procesoId": 1,
  "candidatoId": 1
}
```

### Resultados

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/resultados/procesos` | Lista todos los comicios y su estado activo. |
| `GET` | `/api/resultados/procesos/:id` | Obtiene indicadores y votos por candidatura. |

## Páginas

- `/index.html`: resumen de resultados y participación.
- `/trabajadores.html`: administración de trabajadores.
- `/equipos.html`: consulta de comicios, candidaturas y propuestas.
- `/sufragio.html`: consulta por DNI y registro de votos.

## Estructura del proyecto

```text
app-GRUPOJAVAL/
├── public/
│   ├── css/
│   ├── js/
│   └── *.html
├── src/
│   ├── config/
│   ├── controller/
│   ├── db/
│   │   ├── migrations/
│   │   └── seeds/
│   ├── routes/
│   ├── app.js
│   ├── server.js
│   └── utils.js
├── .env
├── knexfile.js
└── package.json
```

## Seguridad

No publiques el archivo `.env` ni las credenciales de la base de datos. Antes de desplegar en un entorno real se recomienda añadir autenticación, autorización, HTTPS y controles adicionales contra abuso del sufragio.
