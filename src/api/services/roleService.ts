import api from '../axios';
import type { Role, CreateRoleRequest, UpdateRoleRequest, Permission } from '../types';

export const roleService = {
  /**
   * List all roles
   * GET /roles
   */
  list: async (): Promise<Role[]> => {
    const response = await api.get<Role[]>('/roles');
    return response.data;
  },

  /**
   * Get role by ID
   * GET /roles/:id
   */
  getById: async (id: string): Promise<Role> => {
    const response = await api.get<Role>(`/roles/${id}`);
    return response.data;
  },

  /**
   * Create a new role
   * POST /roles
   */
  create: async (data: CreateRoleRequest): Promise<Role> => {
    const response = await api.post<Role>('/roles', data);
    return response.data;
  },

  /**
   * Update role
   * PUT /roles/:id
   */
  update: async (id: string, data: UpdateRoleRequest): Promise<Role> => {
    const response = await api.put<Role>(`/roles/${id}`, data);
    return response.data;
  },

  /**
   * Delete role
   * DELETE /roles/:id
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`/roles/${id}`);
  },

  /**
   * Get role's permissions
   * GET /roles/:id/permissions
   */
  getPermissions: async (id: string): Promise<Permission[]> => {
    const response = await api.get<Permission[]>(`/roles/${id}/permissions`);
    return response.data;
  },

  /**
   * Assign permission to role
   * POST /roles/:id/permissions
   * Body: { permissionId: "perm-123" }
   */
  assignPermission: async (roleId: string, permissionId: string): Promise<void> => {
    await api.post(`/roles/${roleId}/permissions`, { permissionId });
  },

  /**
   * Remove permission from role
   * DELETE /roles/:id/permissions/:permissionId
   */
  removePermission: async (roleId: string, permissionId: string): Promise<void> => {
    await api.delete(`/roles/${roleId}/permissions/${permissionId}`);
  },
};
