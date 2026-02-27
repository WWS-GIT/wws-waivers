import { NextRequest, NextResponse } from 'next/server';
import { hashPassword, verifyPassword, createAdminSession, clearAdminSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { password, action } = body;

    if (action === 'logout') {
      await clearAdminSession();
      return NextResponse.json({ success: true });
    }

    if (!password) {
      return NextResponse.json(
        { error: 'Password required' },
        { status: 400 }
      );
    }

    // Get admin password from environment
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
      return NextResponse.json(
        { error: 'Admin password not configured' },
        { status: 500 }
      );
    }

    // Check if password is already hashed (starts with $2a$ or $2b$)
    const isHashed = adminPassword.startsWith('$2a$') || adminPassword.startsWith('$2b$');

    let isValid = false;
    if (isHashed) {
      // Password in env is hashed, use bcrypt compare
      isValid = await verifyPassword(password, adminPassword);
    } else {
      // Password in env is plain text (for development)
      isValid = password === adminPassword;
    }

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid password' },
        { status: 401 }
      );
    }

    // Create session
    await createAdminSession();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 }
    );
  }
}
