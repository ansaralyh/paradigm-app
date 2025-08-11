import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { verifyToken, extractTokenFromRequest } from '@/lib/auth';
import { GroupResponse } from '@/types';

export async function GET(request: NextRequest) {
  try {
    // Extract and verify JWT token
    const token = extractTokenFromRequest(request);
    if (!token) {
      return NextResponse.json<GroupResponse>({
        success: false,
        error: 'Authentication token required'
      }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json<GroupResponse>({
        success: false,
        error: 'Invalid or expired token'
      }, { status: 401 });
    }

    // Get user's groups
    const userGroups = await db.getUserGroups(payload.userId);

    return NextResponse.json<GroupResponse>({
      success: true,
      groups: userGroups
    });

  } catch (error) {
    console.error('Groups API error:', error);
    return NextResponse.json<GroupResponse>({
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Extract and verify JWT token
    const token = extractTokenFromRequest(request);
    if (!token) {
      return NextResponse.json<GroupResponse>({
        success: false,
        error: 'Authentication token required'
      }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json<GroupResponse>({
        success: false,
        error: 'Invalid or expired token'
      }, { status: 401 });
    }

    const body = await request.json();
    const { groupId } = body;

    // Check if user has access to the specified group
    if (!payload.groups.includes(groupId)) {
      return NextResponse.json<GroupResponse>({
        success: false,
        error: 'Access denied to this group'
      }, { status: 403 });
    }

    // Get specific group details
    const userGroups = await db.getUserGroups(payload.userId);
    const requestedGroup = userGroups.find(group => group.id === groupId);

    if (!requestedGroup) {
      return NextResponse.json<GroupResponse>({
        success: false,
        error: 'Group not found'
      }, { status: 404 });
    }

    return NextResponse.json<GroupResponse>({
      success: true,
      groups: [requestedGroup]
    });

  } catch (error) {
    console.error('Groups API error:', error);
    return NextResponse.json<GroupResponse>({
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
}