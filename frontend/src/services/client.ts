import api from './api';

export interface Client {
  id: string;
  name: string;
  category: string;
  logo: string;
  order: number;
  isActive: boolean;
  year?: string;
  website?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const clientService = {
  getAll: (activeOnly?: boolean) =>
    api.get<Client[]>('/partners', { params: activeOnly ? { active: 'true' } : {} }),
  create: (data: { name: string; category: string; logo: string }) =>
    api.post<Client>('/partners', data),
  update: (id: string, data: Partial<Client>) =>
    api.put<Client>(`/partners/${id}`, data),
  delete: (id: string) =>
    api.delete(`/partners/${id}`),
};
