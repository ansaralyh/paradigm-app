import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/models/mongodb';
import Group from '@/models/Group';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { 
      groupId, 
      groupName, 
      description, 
      members, 
      permissions 
    } = body;

    // Validate required fields
    if (!groupId || !groupName || !description) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: groupId, groupName, description'
      }, { status: 400 });
    }

    // Check if group already exists
    const existingGroup = await Group.findOne({ 
      $or: [{ groupId }, { groupName }] 
    });

    if (existingGroup) {
      return NextResponse.json({
        success: false,
        error: 'Group with this groupId or groupName already exists'
      }, { status: 409 });
    }

    // Create new group
    const newGroup = await Group.create({
      groupId,
      groupName,
      description,
      members: members || [],
      permissions: permissions || ['read']
    });

    return NextResponse.json({
      success: true,
      message: 'Group created successfully',
      group: {
        groupId: newGroup.groupId,
        groupName: newGroup.groupName,
        description: newGroup.description,
        members: newGroup.members,
        permissions: newGroup.permissions
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating group:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
} 