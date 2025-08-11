import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { generateToken } from '@/lib/auth';
import { LoginRequest, LoginResponse } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: LoginRequest = await request.json();
    const { email, password } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json<LoginResponse>({
        success: false,
        error: 'Email and password are required'
      }, { status: 400 });
    }

    // Validate user credentials
    const user = await db.validateUser(email, password);
    
    if (!user) {
      return NextResponse.json<LoginResponse>({
        success: false,
        error: 'Invalid email or password'
      }, { status: 401 });
    }

    // Generate JWT token
    const token = generateToken(user);

    // Return success response
    return NextResponse.json<LoginResponse>({
      success: true,
      user: {
        id: user.userId,
        email: user.email,
        groups: user.groups,
        roles: {
          [user.groups[0]]: user.permission // Map permission to first group
        }
      },
      token
    });

  } catch (error) {
    console.error('Authentication error:', error);
    return NextResponse.json<LoginResponse>({
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
}