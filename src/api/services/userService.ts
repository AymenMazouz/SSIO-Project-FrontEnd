import api from '../axios';
import type {
  UserListItem,
  UserDetails,
  CreateUserRequest,
  UpdateUserRequest,
  Role,
} from '../types';

export const userService = {
  /**
   * List all users
   */
  list: async (): Promise<UserListItem[]> => {
    const response = await api.get<UserListItem[]>('/users');
    return response.data;
  },

  /**
   * Get user by ID
   */
  getById: async (id: string): Promise<UserDetails> => {
    const response = await api.get<UserDetails>(`/users/${id}`);
    return response.data;
  },

  /**
   * Create a new user
   */
  create: async (data: CreateUserRequest): Promise<UserListItem> => {
    const response = await api.post<UserListItem>('/users', data);
    return response.data;
  },

  /**
   * Update user
   */
  update: async (id: string, data: UpdateUserRequest): Promise<UserDetails> => {
    const response = await api.put<UserDetails>(`/users/${id}`, data);
    return response.data;
  },

  /**
   * Delete user
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`/users/${id}`);
  },

  /**
   * Get user's roles
   */
  getRoles: async (id: string): Promise<Role[]> => {
    const response = await api.get<Role[]>(`/users/${id}/roles`);
    return response.data;
  },

  /**
   * Assign role to user
   * POST /users/:id/roles
   * Body: { roleId: "role-123" }
   */
  assignRole: async (userId: string, roleId: string): Promise<void> => {
    await api.post(`/users/${userId}/roles`, { roleId });
  },

  /**
   * Remove role from user
   */
  removeRole: async (userId: string, roleId: string): Promise<void> => {
    await api.delete(`/users/${userId}/roles/${roleId}`);
  },
};
