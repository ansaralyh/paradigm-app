export interface User {
    id: string;
    email: string;
    password: string;
    groups: string[];
    roles: { [groupId: string]: string }; // groupId -> role mapping
    createdAt: Date;
    updatedAt: Date;
  }
  
  export interface Group {
    id: string;
    name: string;
    description: string;
    permissions: string[];
    createdAt: Date;
  }
  
  export interface LoginRequest {
    email: string;
    password: string;
  }
  
  export interface LoginResponse {
    success: boolean;
    user?: {
      id: string;
      email: string;
      groups: string[];
      roles: { [groupId: string]: string };
    };
    token?: string;
    error?: string;
  }
  
  export interface GroupResponse {
    success: boolean;
    groups?: Group[];
    error?: string;
  }