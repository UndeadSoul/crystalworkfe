# CrystalWork — Frontend

Interfaz web de **CrystalWork**: aplicación de página única (SPA) en **React 19 +
Vite** que consume la API del backend (**Django + DRF**, repositorio
`CrystalWorkBe`). Desde aquí se gestionan clientes, cotizaciones, proyectos,
pagos, catálogo de precios y el panel de administración de la empresa.

---

## Requisitos

- **Node.js 18+** y **npm**
- El **backend** corriendo (ver `CrystalWorkBe/README.md`); sin él, la app no
  tiene datos ni autenticación.

---

## Puesta en marcha

```bash
npm install

# Configuración: crea tu .env a partir de la plantilla (el .env NO se versiona)
copy .env.example .env      # Windows   |   Linux/Mac:  cp .env.example .env

npm run dev                 # servidor de desarrollo (Vite) con recarga en caliente
```

Por defecto la app apunta al backend en `http://127.0.0.1:8000`. Si tu backend
corre en otra dirección/puerto, edita `VITE_API_URL` en el `.env`.

> El backend, en desarrollo, debe correr con `DEBUG=True` (permite el origen del
> frontend por CORS). En producción, define `CORS_ALLOWED_ORIGINS` en el backend
> con el origen de este frontend.

---

## Variables de entorno

Se definen en `.env` (no se versiona; la plantilla es [.env.example](.env.example)).

| Variable | Para qué |
|---|---|
| `VITE_API_URL` | URL base del backend. Por defecto `http://127.0.0.1:8000`. |

---

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con HMR. |
| `npm run build` | Build de producción (genera `dist/`). |
| `npm run preview` | Previsualiza localmente el build de producción. |
| `npm run lint` | Análisis estático con oxlint. |

---

## Estructura

```
src/
  pages/        Vistas (Landing, Login, Dashboard, Cotizaciones, Proyectos, Clientes, Precios, ...)
  components/   Componentes reutilizables (Layout, CrudTable, modales, PagosPanel, ...)
  contexts/     AuthContext (sesión) y UIFeedback (diálogos y toasts)
  services/     Llamadas a la API por dominio
  utils/        Validación, formato, roles, RUT, etc.
  styles/       Hoja de estilos (app.css)
  api.js        Cliente HTTP (URL base, token JWT, manejo de refresh)
```

---

## Despliegue

`npm run build` genera `dist/`, que se sirve como archivos estáticos desde un
servidor web o plataforma. Define `VITE_API_URL` apuntando al backend de
producción (idealmente por HTTPS; si el frontend es `https://` y la API `http://`,
el navegador bloquea el *mixed content*).
