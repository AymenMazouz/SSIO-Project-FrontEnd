import api from '../axios';
import type { Permission, CreatePermissionRequest, UpdatePermissionRequest } from '../types';

export const permissionService = {
  /**
   * List all permissions
   * GET /permissions
   */
  list: async (): Promise<Permission[]> => {
    const response = await api.get<Permission[]>('/permissions');
    return response.data;
  },

  /**
   * Get permission by ID
   * GET /permissions/:id
   */
  getById: async (id: string): Promise<Permission> => {
    const response = await api.get<Permission>(`/permissions/${id}`);
    return response.data;
  },

  /**
   * Create a new permission
   * POST /permissions
   */
  create: async (data: CreatePermissionRequest): Promise<Permission> => {
    const response = await api.post<Permission>('/permissions', data);
    return response.data;
  },

  /**
   * Update permission
   * PUT /permissions/:id
   */
  update: async (id: string, data: UpdatePermissionRequest): Promise<Permission> => {
    const response = await api.put<Permission>(`/permissions/${id}`, data);
    return response.data;
  },

  /**
   * Delete permission
   * DELETE /permissions/:id
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`/permissions/${id}`);
  },
};
