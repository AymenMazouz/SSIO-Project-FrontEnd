// Auth Types
export interface User {
  id: string;
  username: string;
  email: string;
  roles: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}

export interface MeResponse {
  user: User;
}

export interface LogoutResponse {
  message: string;
}

// User Types
export interface UserListItem {
  id: string;
  username: string;
  email: string;
  enabled: boolean;
}

export interface UserDetails extends UserListItem {
  admin: boolean;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
}

export interface UpdateUserRequest {
  username?: string;
  email?: string;
  enabled?: boolean;
}

// Role Types
export interface Role {
  id: string;
  name: string;
  role_id?: string; // Some endpoints return this as the role name
  is_internal?: boolean;
}

export interface CreateRoleRequest {
  name: string;
}

export interface UpdateRoleRequest {
  name: string;
}

// Permission Types
export interface Permission {
  id: string;
  name: string;
  description?: string;
  action: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  resource: string;
  is_regex?: boolean;
}

export interface CreatePermissionRequest {
  name: string;
  description?: string;
  action: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  resource: string;
}

export interface UpdatePermissionRequest {
  name?: string;
  description?: string;
  action?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  resource?: string;
}

// IoT Service Group Types
export interface ServiceGroupAttribute {
  object_id: string;
  name: string;
  type: 'Number' | 'String' | 'Boolean' | 'DateTime';
}

export interface ServiceGroup {
  apikey: string;
  entity_type: string;
  resource: string;
  attributes: ServiceGroupAttribute[];
}

export interface ServiceGroupsResponse {
  count: number;
  services: ServiceGroup[];
}

export interface CreateServiceGroupRequest {
  services: Array<{
    apikey: string;
    entity_type: string;
    resource: '/iot/d' | '/iot/json';
    attributes: ServiceGroupAttribute[];
  }>;
}

export interface UpdateServiceGroupRequest {
  cbroker?: string;
  trust?: string;
}

// IoT Device Types
export interface DeviceAttribute {
  object_id: string;
  name: string;
  type: string;
}

export interface Device {
  device_id: string;
  entity_name: string;
  entity_type: string;
  transport: 'HTTP' | 'MQTT';
  attributes: DeviceAttribute[];
}

export interface DevicesResponse {
  count: number;
  devices: Device[];
}

export interface CreateDeviceRequest {
  devices: Array<{
    device_id: string;
    entity_name: string;
    entity_type: string;
    apikey: string;
    protocol: 'IoTA-UL' | 'IoTA-JSON';
    transport: 'HTTP' | 'MQTT';
    attributes: DeviceAttribute[];
  }>;
}

// IoT Sensor Account Types
export interface SensorAccount {
  id: string;
}

export interface SensorsListResponse {
  iots: SensorAccount[];
}

export interface SensorDetails {
  id: string;
  oauth_client_id: string;
}

export interface CreateSensorResponse {
  sensorId: string;
  password: string;
  message: string;
}

export interface ResetSensorPasswordResponse {
  sensorId: string;
  newPassword: string;
  message: string;
}

// Orion Entity Types
export interface EntityAttribute {
  type: string;
  value: unknown;
  metadata?: Record<string, unknown>;
}

export interface Entity {
  id: string;
  type: string;
  [key: string]: EntityAttribute | string;
}

// Alias for OrionEntity used in orionService
export interface OrionEntity {
  id: string;
  type: string;
  [key: string]: any;
}

export interface EntityType {
  type: string;
  count: number;
}

export interface ListEntitiesParams {
  type?: string;
  limit?: number;
  offset?: number;
}

export interface CreateEntityRequest {
  id: string;
  type: string;
  [key: string]: {
    type: string;
    value: unknown;
  } | string;
}

export interface UpdateEntityRequest {
  [key: string]: {
    type: string;
    value: unknown;
  };
}

// Activity Log Types
export interface ActivityLog {
  id: string;
  timestamp: string;
  username: string;
  message: string;
  category: 'Authentication' | 'Users' | 'Roles' | 'Permissions' | 'IoT' | 'Orion' | 'System';
  severity: 'info' | 'warning' | 'error';
  statusCode: number;
  durationMs: number;
  method: string;
  path: string;
}

export interface ActivityLogsResponse {
  total: number;
  logs: ActivityLog[];
}

// API Error Types
export interface ApiError {
  statusCode: number;
  message: string | string[];
  error: string;
}
