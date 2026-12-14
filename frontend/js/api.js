import { auth } from "./firebase.js";

const API_URL = 'https://sistema-manutencao-didg.onrender.com/api';

async function request(endpoint, options = {}) {
  // Pega o token JWT do usuÃ¡rio logado no Firebase
  const token = auth.currentUser ? await auth.currentUser.getIdToken() : '';

  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) return null;

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Erro na requisiÃ§Ã£o');
  }
  return data;
}

export const api = {
  // UsuÃ¡rios & Dashboard
  getMe: () => request('/users/me'),
  getUsers: () => request('/users'),
  getDashboard: () => request('/dashboard'),

  // Categorias
  getCategories: () => request('/categories'),
  createCategory: (name) => request('/categories', { method: 'POST', body: JSON.stringify({ name }) }),
  updateCategory: (id, name) => request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify({ name }) }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: 'DELETE' }),

  // Locais
  getLocations: () => request('/locations'),
  createLocation: (data) => request('/locations', { method: 'POST', body: JSON.stringify(data) }),
  updateLocation: (id, data) => request(`/locations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteLocation: (id) => request(`/locations/${id}`, { method: 'DELETE' }),

  // TÃ©cnicos
  getTechnicians: () => request('/technicians'),
  createTechnician: (data) => request('/technicians', { method: 'POST', body: JSON.stringify(data) }),
  updateTechnician: (id, data) => request(`/technicians/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTechnician: (id) => request(`/technicians/${id}`, { method: 'DELETE' }),

  // Equipamentos
  getEquipments: (search = '') => request(`/equipments?search=${encodeURIComponent(search)}`),
  createEquipment: (data) => request('/equipments', { method: 'POST', body: JSON.stringify(data) }),
  updateEquipment: (id, data) => request(`/equipments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteEquipment: (id) => request(`/equipments/${id}`, { method: 'DELETE' }),

  // Ordens de ServiÃ§o
  getWorkOrders: () => request('/work-orders'),
  createWorkOrder: (data) => request('/work-orders', { method: 'POST', body: JSON.stringify(data) }),
  updateWorkOrderStatus: (id, status) =>
    request(`/work-orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteWorkOrder: (id) => request(`/work-orders/${id}`, { method: 'DELETE' }),
};
