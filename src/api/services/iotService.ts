import api from '../axios';
import type {
  ServiceGroup,
  ServiceGroupsResponse,
  CreateServiceGroupRequest,
  UpdateServiceGroupRequest,
  Device,
  DevicesResponse,
  CreateDeviceRequest,
  SensorAccount,
  SensorsListResponse,
  SensorDetails,
  CreateSensorResponse,
  ResetSensorPasswordResponse,
} from '../types';

// ==================== Service Groups ====================

export const serviceGroupService = {
  /**
   * List all service groups
   */
  list: async (): Promise<ServiceGroupsResponse> => {
    const response = await api.get<ServiceGroupsResponse>('/iot/groups');
    return response.data;
  },

  /**
   * Create a new service group
   */
  create: async (data: CreateServiceGroupRequest): Promise<void> => {
    await api.post('/iot/groups', data);
  },

  /**
   * Update a service group (add trust tokens)
   */
  update: async (resource: string, apikey: string, data: UpdateServiceGroupRequest): Promise<void> => {
    await api.put('/iot/groups', data, {
      params: { resource, apikey }
    });
  },

  /**
   * Delete a service group
   */
  delete: async (resource: string, apikey: string): Promise<void> => {
    await api.delete('/iot/groups', {
      params: { resource, apikey }
    });
  },
};

// ==================== Devices ====================

export const deviceService = {
  /**
   * List all devices
   */
  list: async (): Promise<DevicesResponse> => {
    const response = await api.get<DevicesResponse>('/iot/devices');
    return response.data;
  },

  /**
   * Get a device by ID
   */
  getById: async (deviceId: string): Promise<Device> => {
    const response = await api.get<Device>(`/iot/devices/${deviceId}`);
    return response.data;
  },

  /**
   * Create (provision) a new device
   */
  create: async (data: CreateDeviceRequest): Promise<void> => {
    await api.post('/iot/devices', data);
  },

  /**
   * Update a device
   */
  update: async (deviceId: string, data: Partial<Device>): Promise<void> => {
    await api.put(`/iot/devices/${deviceId}`, data);
  },

  /**
   * Delete a device
   */
  delete: async (deviceId: string): Promise<void> => {
    await api.delete(`/iot/devices/${deviceId}`);
  },
};

// ==================== Sensor Accounts ====================

export const sensorAccountService = {
  /**
   * List all sensor accounts
   */
  list: async (): Promise<SensorAccount[]> => {
    const response = await api.get<{ iot_agents?: SensorAccount[]; iots?: SensorAccount[] }>('/iot/sensors');
    // Handle both possible response formats
    return response.data.iot_agents || response.data.iots || [];
  },

  /**
   * Get sensor details by ID
   */
  getById: async (sensorId: string): Promise<SensorDetails> => {
    const response = await api.get<SensorDetails>(`/iot/sensors/${sensorId}`);
    return response.data;
  },

  /**
   * Create a new sensor account
   * ⚠️ IMPORTANT: The password is only shown ONCE!
   */
  create: async (): Promise<CreateSensorResponse> => {
    const response = await api.post<CreateSensorResponse>('/iot/sensors');
    return response.data;
  },

  /**
   * Reset sensor password
   * ⚠️ IMPORTANT: Update the physical device with the new password!
   */
  resetPassword: async (sensorId: string): Promise<ResetSensorPasswordResponse> => {
    const response = await api.patch<ResetSensorPasswordResponse>(`/iot/sensors/${sensorId}/reset-password`);
    return response.data;
  },

  /**
   * Delete a sensor account
   */
  delete: async (sensorId: string): Promise<void> => {
    await api.delete(`/iot/sensors/${sensorId}`);
  },
};
