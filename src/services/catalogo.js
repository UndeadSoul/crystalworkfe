import api, { getAllPages } from "../api";

// Genera un CRUD estándar sobre un endpoint del catálogo.
function crud(base) {
  return {
    list: () => getAllPages(base),
    create: (data) => api.post(base, data).then((r) => r.data),
    update: (id, data) => api.put(`${base}${id}/`, data).then((r) => r.data),
    remove: (id) => api.delete(`${base}${id}/`),
  };
}

export const seriesApi = crud("/api/catalogo/series/");
export const perfilSerieApi = crud("/api/catalogo/perfiles-serie/");
export const precioSerieApi = crud("/api/catalogo/precios-serie/");
export const planchaApi = crud("/api/catalogo/planchas/");
export const insumoApi = crud("/api/catalogo/insumos/");

export function getConfigEmpresa() {
  return api.get("/api/catalogo/empresa/").then((r) => r.data);
}

export function updateConfigEmpresa(data) {
  return api.put("/api/catalogo/empresa/", data).then((r) => r.data);
}

export function getCambiosPrecios() {
  return getAllPages("/api/catalogo/cambios/");
}
