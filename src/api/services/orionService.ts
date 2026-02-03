import api from '../axios';
import type {
  Entity,
  EntityType,
  ListEntitiesParams,
  CreateEntityRequest,
  UpdateEntityRequest,
} from '../types';

export const orionService = {
  /**
   * List all entities with optional filtering
   */
  list: async (params?: ListEntitiesParams): Promise<Entity[]> => {
    const response = await api.get<Entity[]>('/orion/entities', { params });
    return response.data;
  },

  /**
   * Get an entity by ID
   */
  getById: async (entityId: string): Promise<Entity> => {
    const response = await api.get<Entity>(`/orion/entities/${encodeURIComponent(entityId)}`);
    return response.data;
  },

  /**
   * Get all entity types
   */
  getTypes: async (): Promise<EntityType[]> => {
    const response = await api.get<EntityType[]>('/orion/types');
    return response.data;
  },

  /**
   * Create a new entity
   */
  create: async (data: CreateEntityRequest): Promise<void> => {
    await api.post('/orion/entities', data);
  },

  /**
   * Update entity attributes
   */
  updateAttributes: async (entityId: string, data: UpdateEntityRequest): Promise<void> => {
    await api.patch(`/orion/entities/${encodeURIComponent(entityId)}/attrs`, data);
  },

  /**
   * Delete an entity
   */
  delete: async (entityId: string): Promise<void> => {
    await api.delete(`/orion/entities/${encodeURIComponent(entityId)}`);
  },
};
