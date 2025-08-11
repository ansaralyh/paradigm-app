import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';
import { IUser } from '@/models/User';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export interface JWTPayload {
  userId: string;
  email: string;
  groups: string[];
  permission: string;
}

// Generate JWT token
export function generateToken(user: IUser): string {
  const payload: JWTPayload = {
    userId: user.userId,
    email: user.email,
    groups: user.groups,
    permission: user.permission
  };

  return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
}

// Verify JWT token
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    return null;
  }
}

// Extract token from request headers
export function extractTokenFromRequest(req: NextRequest): string | null {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7); // Remove 'Bearer ' prefix
}

// Check if user has access to a specific group
export function hasGroupAccess(userGroups: string[], requiredGroup: string): boolean {
  return userGroups.includes(requiredGroup);
}

// Check if user has specific role in a group
export function hasRoleAccess(userRoles: { [groupId: string]: string }, groupId: string, requiredRole: string): boolean {
  const userRole = userRoles[groupId];
  if (!userRole) return false;

  const roleHierarchy = {
    'admin': 3,
    'editor': 2,
    'viewer': 1
  };

  const userRoleLevel = roleHierarchy[userRole as keyof typeof roleHierarchy] || 0;
  const requiredRoleLevel = roleHierarchy[requiredRole as keyof typeof roleHierarchy] || 0;

  return userRoleLevel >= requiredRoleLevel;
}