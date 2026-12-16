import { cookies } from 'next/headers';
import { jwtVerify, SignJWT } from 'jose';
import { db } from '@/lib/db';

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || 'default-secret-key-change-this-in-prod'
);

export const USER_SESSION_COOKIE = 'user_session';

export async function signUserSessionToken(user: {
    id: string;
    email: string;
    firstName?: string | null;
    displayName?: string | null;
}): Promise<string> {
    return new SignJWT({
        id: user.id,
        email: user.email,
        firstName: user.firstName ?? null,
        displayName: user.displayName ?? null,
    })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('30d')
        .sign(JWT_SECRET);
}

export interface UserSession {
    id: string;
    email: string;
    firstName?: string | null;
    displayName?: string | null;
}

/**
 * Get the current user from the session cookie
 * Returns null if not authenticated
 */
export async function getUserFromCookie(): Promise<UserSession | null> {
    try {
        const cookieStore = await cookies();
        const sessionCookie = cookieStore.get('user_session') || cookieStore.get('admin_session');

        if (!sessionCookie?.value) {
            return null;
        }

        const { payload } = await jwtVerify(sessionCookie.value, JWT_SECRET);

        if (!payload.id || typeof payload.id !== 'string') {
            return null;
        }

        // Fetch fresh user data from database
        const user = await db.user.findUnique({
            where: { id: payload.id },
            select: {
                id: true,
                email: true,
                firstName: true,
                displayName: true,
            }
        });

        if (!user) {
            return null;
        }

        return user;
    } catch (error) {
        // Token invalid or expired
        return null;
    }
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
    const user = await getUserFromCookie();
    return user !== null;
}

/**
 * Require authentication - throws if not authenticated
 */
export async function requireAuth(): Promise<UserSession> {
    const user = await getUserFromCookie();
    if (!user) {
        throw new Error('Authentication required');
    }
    return user;
}
