import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { signUserSessionToken, USER_SESSION_COOKIE } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/spam-protection';

const prisma = db;

export async function POST(request: NextRequest) {
    try {
        const ip = getClientIp(request);
        const rateLimit = checkRateLimit(ip, 'auth_login', 10, 600);
        if (!rateLimit.allowed) {
            return NextResponse.json(
                { success: false, message: 'Too many login attempts. Please wait a few minutes.' },
                { status: 429 }
            );
        }

        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json(
                { success: false, message: 'Email and password are required' },
                { status: 400 }
            );
        }

        // Find user by email
        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase() },
            select: {
                id: true,
                email: true,
                passwordHash: true,
                firstName: true,
                lastName: true,
                displayName: true,
                streakCount: true,
                longestStreak: true,
                lastStreakUpdate: true,
            }
        });

        if (!user || !user.passwordHash) {
            return NextResponse.json(
                { success: false, message: 'Invalid email or password' },
                { status: 401 }
            );
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.passwordHash);

        if (!isValidPassword) {
            return NextResponse.json(
                { success: false, message: 'Invalid email or password' },
                { status: 401 }
            );
        }

        // Create signed JWT session token for Server Actions & API routes
        const sessionToken = await signUserSessionToken(user);
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

        const cookieStore = await cookies();
        cookieStore.set(USER_SESSION_COOKIE, sessionToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            expires: expiresAt,
            path: '/',
        });

        cookieStore.set('auth-token', sessionToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            expires: expiresAt,
            path: '/',
        });

        // Store user ID in cookie for quick access
        cookieStore.set('user-id', user.id, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            expires: expiresAt,
            path: '/',
        });

        return NextResponse.json({
            success: true,
            token: sessionToken,
            user: {
                name: user.displayName || user.firstName,
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                displayName: user.displayName,
                streakCount: user.streakCount,
                longestStreak: user.longestStreak,
                lastStreakUpdate: user.lastStreakUpdate,
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { success: false, message: 'An error occurred during login' },
            { status: 500 }
        );
    }
}
