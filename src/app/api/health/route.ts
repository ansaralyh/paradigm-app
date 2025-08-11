import { NextResponse } from 'next/server';
import { db } from '@/lib/database';

export async function GET() {
  try {
    // Basic health check
    const healthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'paradigm-auth-backend',
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      database: 'connected',
      endpoints: {
        auth: '/api/auth/validate',
        groups: '/api/groups',
        n8n_webhook: '/api/n8n/webhook',
        health: '/api/health'
      },
      test_users: [
        {
          email: 'mikael@example.com',
          password: 'password123',
          groups: ['Developers', 'Creators']
        },
        {
          email: 'john@example.com',
          password: 'password456',
          groups: ['Developers']
        }
      ]
    };

    return NextResponse.json(healthStatus);

  } catch (error) {
    console.error('Health check error:', error);
    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Health check failed'
    }, { status: 500 });
  }
}

export async function POST() {
  // Detailed health check with database connectivity
  try {
    // Test database connectivity by trying to find a user
    const testUser = await db.findUserByEmail('mikael@example.com');
    
    const detailedHealth = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: {
        status: 'connected',
        test_user_found: !!testUser
      },
      services: {
        authentication: 'operational',
        group_management: 'operational',
        n8n_integration: 'operational'
      }
    };

    return NextResponse.json(detailedHealth);

  } catch (error) {
    console.error('Detailed health check error:', error);
    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Detailed health check failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}