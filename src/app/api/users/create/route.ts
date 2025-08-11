import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/models/mongodb';
import User from '@/models/User';
import Group from '@/models/Group';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { 
      userId, 
      fullName, 
      email, 
      password, 
      role, 
      permission, 
      groups 
    } = body;

    // Validate required fields
    if (!userId || !fullName || !email || !password || !role || !permission) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: userId, fullName, email, password, role, permission'
      }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email: email.toLowerCase() }, { userId }] 
    });

    if (existingUser) {
      return NextResponse.json({
        success: false,
        error: 'User with this email or userId already exists'
      }, { status: 409 });
    }

    // Validate groups if provided
    if (groups && groups.length > 0) {
      const validGroups = await Group.find({ groupId: { $in: groups } });
      if (validGroups.length !== groups.length) {
        return NextResponse.json({
          success: false,
          error: 'Some groups do not exist'
        }, { status: 400 });
      }
    }

    // Create new user
    const newUser = await User.create({
      userId,
      fullName,
      email: email.toLowerCase(),
      password,
      role,
      permission,
      groups: groups || []
    });

    // Update groups with new member
    if (groups && groups.length > 0) {
      for (const groupId of groups) {
        await Group.updateOne(
          { groupId },
          { $addToSet: { members: userId } }
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: 'User created successfully',
      user: {
        userId: newUser.userId,
        fullName: newUser.fullName,
        email: newUser.email,
        role: newUser.role,
        permission: newUser.permission,
        groups: newUser.groups
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
} 