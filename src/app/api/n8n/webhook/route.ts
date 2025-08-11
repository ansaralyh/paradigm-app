import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { generateToken, verifyToken, extractTokenFromRequest } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, data } = body;

    // Handle different n8n webhook actions
    switch (action) {
      case 'validate_credentials':
        return await handleCredentialValidation(data);
      
      case 'get_user_groups':
        return await handleGetUserGroups(request);
      
      case 'validate_group_access':
        return await handleGroupAccessValidation(request, data);
      
      default:
        return NextResponse.json({
          success: false,
          error: 'Unknown action'
        }, { status: 400 });
    }

  } catch (error) {
    console.error('n8n webhook error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
}

async function handleCredentialValidation(data: any) {
  const { email, password } = data;

  if (!email || !password) {
    return NextResponse.json({
      success: false,
      error: 'Email and password are required'
    }, { status: 400 });
  }

  const user = await db.validateUser(email, password);
  
  if (!user) {
    return NextResponse.json({
      success: false,
      error: 'Invalid credentials'
    }, { status: 401 });
  }

  const token = generateToken(user);

  return NextResponse.json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      groups: user.groups,
      roles: user.roles
    },
    token
  });
}

async function handleGetUserGroups(request: NextRequest) {
  const token = extractTokenFromRequest(request);
  if (!token) {
    return NextResponse.json({
      success: false,
      error: 'Authentication token required'
    }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({
      success: false,
      error: 'Invalid or expired token'
    }, { status: 401 });
  }

  const userGroups = await db.getUserGroups(payload.userId);

  return NextResponse.json({
    success: true,
    groups: userGroups
  });
}

async function handleGroupAccessValidation(request: NextRequest, data: any) {
  const token = extractTokenFromRequest(request);
  if (!token) {
    return NextResponse.json({
      success: false,
      error: 'Authentication token required'
    }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({
      success: false,
      error: 'Invalid or expired token'
    }, { status: 401 });
  }

  const { groupId, requiredRole = 'viewer' } = data;

  if (!payload.groups.includes(groupId)) {
    return NextResponse.json({
      success: false,
      error: 'Access denied to this group'
    }, { status: 403 });
  }

  const userRole = payload.roles[groupId];
  if (!userRole) {
    return NextResponse.json({
      success: false,
      error: 'No role assigned for this group'
    }, { status: 403 });
  }

  return NextResponse.json({
    success: true,
    access: true,
    userRole,
    requiredRole
  });
}