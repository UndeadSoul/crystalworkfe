import axios from "axios";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "./constants";
import { finPeticion, inicioPeticion } from "./utils/actividad";
import { zonaNavegador } from "./utils/format";

const baseURL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const api = axios.create({ baseURL });

// Adjunta el token de acceso a cada peticion y la cuenta como actividad
// (barra de carga global). Envia la zona horaria del navegador para que los
// textos con hora que arma el servidor coincidan con los de pantalla.
api.interceptors.request.use(
  (config) => {
    inicioPeticion();
    const token = localStorage.getItem(ACCESS_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config.headers["X-Zona-Horaria"] = zonaNavegador();
    return config;
  },
  (error) => Promise.reject(error)
);

// Si una peticion falla con 401, intenta refrescar el token una sola vez
// y reintenta de forma transparente.
let refreshing = null;

api.interceptors.response.use(
  (response) => {
    finPeticion();
    return response;
  },
  async (error) => {
    finPeticion();
    const original = error.config;
    const status = error.response ? error.response.status : null;

    if (status === 401 && original && !original._retry) {
      original._retry = true;
      const refresh = localStorage.getItem(REFRESH_TOKEN);
      if (!refresh) return Promise.reject(error);

      try {
        if (!refreshing) {
          refreshing = axios.post(`${baseURL}/api/token/refresh/`, { refresh });
        }
        const res = await refreshing;
        refreshing = null;
        localStorage.setItem(ACCESS_TOKEN, res.data.access);
        // El backend rota el refresh token (ROTATE_REFRESH_TOKENS): el anterior
        // queda invalidado, así que hay que guardar el nuevo.
        if (res.data.refresh) {
          localStorage.setItem(REFRESH_TOKEN, res.data.refresh);
        }
        original.headers.Authorization = `Bearer ${res.data.access}`;
        return api(original);
      } catch (refreshError) {
        refreshing = null;
        localStorage.removeItem(ACCESS_TOKEN);
        localStorage.removeItem(REFRESH_TOKEN);
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Listados paginados: la API responde {count, next, previous, results}. Este
// helper recorre todas las páginas y devuelve el array completo, para que las
// vistas sigan recibiendo una lista (sin cambiar su código). Si la respuesta no
// viene paginada (un array u otro objeto), la devuelve tal cual.
export async function getAllPages(path, config) {
  const primera = await api.get(path, config);
  const data = primera.data;
  if (!data || !Array.isArray(data.results)) return data;
  let resultados = data.results;
  let next = data.next;
  while (next) {
    // `next` es una URL absoluta; axios la usa tal cual (ignora baseURL).
    const r = await api.get(next);
    resultados = resultados.concat(r.data.results);
    next = r.data.next;
  }
  return resultados;
}

export default api;
