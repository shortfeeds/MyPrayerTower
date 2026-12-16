'use server';

import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { cookies, headers } from 'next/headers';
import { z } from 'zod';
import { getUserFromCookie } from '@/lib/auth';
import { notifyIndexNow } from '@/lib/indexnow';
import { moderateContent } from '@/lib/moderation';
import {
    validateHoneypot,
    validateTimeTrap,
    inspectSpamContent,
    checkRateLimit,
    getClientIpHash,
} from '@/lib/spam-protection';

// Alias db to prisma for compatibility
const prisma = db;

const GUEST_COOKIE_NAME = 'mpt_guest_id';

async function getGuestId(createIfMissing = false): Promise<string | null> {
    const cookieStore = await cookies();
    const existing = cookieStore.get(GUEST_COOKIE_NAME)?.value;
    if (existing) return existing;
    if (!createIfMissing) return null;

    const newGuestId = typeof crypto !== 'undefined' && crypto.randomUUID
        ? `guest_${crypto.randomUUID()}`
        : `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

    try {
        cookieStore.set(GUEST_COOKIE_NAME, newGuestId, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 365, // 1 year
            path: '/',
        });
    } catch {
        // Ignore if called in a read-only context
    }
    return newGuestId;
}

// Schemas
const createPrayerSchema = z.object({
    content: z.string().min(5, "Prayer request must be at least 5 characters"),
    category: z.enum(['HEALTH', 'FAMILY', 'WORK', 'FINANCES', 'RELATIONSHIPS', 'GRIEF', 'THANKSGIVING', 'SPIRITUAL', 'WORLD', 'OTHER']),
    visibility: z.enum(['PUBLIC', 'ANONYMOUS', 'PRIVATE']),
    userId: z.string(), // In real app, get from session
});

export async function getPrayerRequests(page = 1, limit = 10, category?: string) {
    try {
        const offset = (page - 1) * limit;
        const [user, guestId] = await Promise.all([
            getUserFromCookie(),
            getGuestId(false),
        ]);

        const visibilityAndStatus: any = {
            visibility: { not: 'PRIVATE' },
            OR: [
                { status: 'APPROVED' },
                ...(user?.id ? [{ status: 'PENDING', userId: user.id }] : []),
                ...(guestId ? [{ status: 'PENDING', guestId }] : []),
            ],
        };

        if (category && category !== 'All') {
            visibilityAndStatus.category = category.toUpperCase();
        }

        const prayers = await prisma.prayerRequest.findMany({
            where: visibilityAndStatus,
            include: {
                user: { // relation name is lowercase
                    select: {
                        firstName: true,
                        lastName: true,
                        avatarUrl: true,
                    }
                },
                _count: {
                    select: { prayerActions: true } // relation name is lowercase
                }
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
            skip: offset,
        });

        // Transform for frontend
        return {
            prayers: prayers.map(p => {
                const isAnon = p.isAnonymous || p.visibility === 'ANONYMOUS';
                const resolvedUser = isAnon
                    ? null
                    : p.user
                        ? p.user
                        : p.authorName
                            ? { firstName: p.authorName, lastName: null, avatarUrl: null }
                            : null;

                return {
                    id: p.id,
                    content: p.content,
                    category: p.category.charAt(0) + p.category.slice(1).toLowerCase(),
                    visibility: p.visibility.toLowerCase(),
                    user: resolvedUser,
                    country: p.authorCountry || undefined,
                    prayerCount: p.prayerCount + (p._count?.prayerActions || 0),
                    createdAt: p.createdAt,
                    isAnswered: p.isAnswered,
                    status: p.status,
                    userId: p.userId || undefined,
                };
            }),
            hasMore: prayers.length === limit
        };

    } catch (error) {
        console.error('Error fetching prayers:', error);
        return { prayers: [], hasMore: false };
    }
}

export async function submitPrayerRequest(prevState: any, formData: FormData) {
    try {
        const content = ((formData.get('content') as string) || '').trim();
        const category = ((formData.get('category') as string) || 'OTHER').trim();
        const visibility = ((formData.get('visibility') as string) || 'PUBLIC').trim();
        const firstName = ((formData.get('firstName') as string) || '').trim().slice(0, 60);
        const country = ((formData.get('country') as string) || '').trim().slice(0, 60);

        if (content.length < 5) {
            return { success: false, message: 'Prayer request must be at least 5 characters.' };
        }
        if (content.length > 2000) {
            return { success: false, message: 'Prayer request must be under 2,000 characters.' };
        }

        // 1. Anti-Spam: Honeypot check (silent drop)
        const honeypot = formData.get('website') as string;
        const honeypotSecondary = formData.get('website_url') as string;
        if (!validateHoneypot(honeypot, honeypotSecondary)) {
            console.warn('[SPAM SHIELD] Prayer request honeypot caught bot');
            return { success: false, message: 'Spam detected.' };
        }

        // 2. Anti-Spam: Time-trap check
        const timeToken = formData.get('_f_time') as string;
        if (timeToken && !validateTimeTrap(timeToken, 2.0)) {
            console.warn('[SPAM SHIELD] Prayer request sub-human submission speed');
            return { success: false, message: 'Submission too rapid. Please take a moment and try again.' };
        }

        // 3. IP & Guest Rate Limiting (protect against floods/scam bots)
        const headersList = await headers();
        const { ip, ipHash } = getClientIpHash(headersList);
        const rateLimit = checkRateLimit(ip, 'prayer_submit', 3, 900); // max 3 per 15 min per IP
        if (!rateLimit.allowed) {
            return {
                success: false,
                message: 'Too many prayer submissions from your connection. Please wait a few minutes before submitting another.'
            };
        }

        // 4. Anti-Spam & Scam Inspection
        const spamCheck = inspectSpamContent({ name: firstName, message: content });
        if (spamCheck.isSpam) {
            console.warn('[SPAM SHIELD] Deleted/blocked spam prayer:', spamCheck.reason);
            return { success: false, message: spamCheck.reason || 'Content rejected as promotional or scam.' };
        }

        // 5. Content Moderation (profanity & link filtering)
        const moderation = moderateContent(content);
        if (!moderation.isValid) {
            return { success: false, message: moderation.reason || 'Content rejected.' };
        }

        // 6. Duplicate submission check (block copy-paste spam bursts within 24h)
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const duplicate = await prisma.prayerRequest.findFirst({
            where: {
                content: { equals: content, mode: 'insensitive' },
                createdAt: { gte: oneDayAgo },
            },
            select: { id: true }
        });
        if (duplicate) {
            return { success: false, message: 'This prayer intention was already submitted recently.' };
        }

        // Identify logged-in user OR assign/read persistent guest cookie
        const user = await getUserFromCookie();
        const guestId = user ? null : await getGuestId(true);

        const validCategories = ['HEALTH', 'FAMILY', 'WORK', 'EDUCATION', 'FINANCES', 'RELATIONSHIPS', 'GRIEF', 'THANKSGIVING', 'SPIRITUAL', 'WORLD', 'OTHER'];
        const upperCat = category.toUpperCase();
        const categoryEnum = validCategories.includes(upperCat) ? upperCat : 'OTHER';

        const validVisibilities = ['PUBLIC', 'ANONYMOUS', 'PRIVATE'];
        const upperVis = visibility.toUpperCase();
        const visibilityEnum = validVisibilities.includes(upperVis) ? upperVis : 'PUBLIC';

        // Careful auto-publish: only auto-approve when completely clean (score === 0, no review flags).
        // Borderline / flagged items go to PENDING for Admin CMS review.
        const needsManualReview = spamCheck.needsReview || moderation.needsReview || spamCheck.score > 0;
        const status = needsManualReview ? 'PENDING' : 'APPROVED';
        const moderationNotes = needsManualReview
            ? `Held for review: ${spamCheck.reason || moderation.reason || 'Borderline content'}`
            : 'Auto-moderated: Approved (Clean Intention)';

        const created = await prisma.prayerRequest.create({
            data: {
                id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
                content,
                category: categoryEnum as any,
                visibility: visibilityEnum as any,
                isAnonymous: visibilityEnum === 'ANONYMOUS',
                userId: user?.id ?? null,
                authorName: user ? null : (firstName || 'Faithful Friend'),
                authorCountry: country || null,
                guestId,
                ipHash,
                spamScore: spamCheck.score,
                status: status as any,
                moderationNotes,
                moderatedAt: needsManualReview ? null : new Date(),
                moderatedBy: needsManualReview ? null : 'SYSTEM_AUTO_MODERATOR',
                updatedAt: new Date(),
            },
            include: {
                user: {
                    select: {
                        firstName: true,
                        lastName: true,
                        avatarUrl: true,
                    }
                }
            }
        });

        revalidatePath('/prayer-wall');
        revalidatePath('/admin/cms/prayers');

        if (!needsManualReview) {
            void notifyIndexNow('/prayer-wall').catch(() => {});
        }

        const isAnon = created.isAnonymous || created.visibility === 'ANONYMOUS';
        const resolvedUser = isAnon
            ? null
            : created.user
                ? created.user
                : created.authorName
                    ? { firstName: created.authorName, lastName: null, avatarUrl: null }
                    : null;

        return {
            success: true,
            message: needsManualReview
                ? 'Your prayer request has been received and queued for review.'
                : 'Your prayer intention has been placed on the Sacred Altar.',
            prayer: visibilityEnum === 'PRIVATE' ? undefined : {
                id: created.id,
                content: created.content,
                category: created.category.charAt(0) + created.category.slice(1).toLowerCase(),
                visibility: created.visibility.toLowerCase(),
                user: resolvedUser,
                country: created.authorCountry || undefined,
                prayerCount: 0,
                createdAt: created.createdAt,
                isAnswered: false,
                status: created.status,
                userId: created.userId || undefined,
            }
        };

    } catch (error) {
        console.error('Error submitting prayer:', error);
        return { success: false, message: 'Failed to submit prayer.' };
    }
}

export async function prayForRequest(prayerId: string) {
    try {
        const user = await getUserFromCookie();
        const guestId = user ? null : await getGuestId(true);
        if (!user && !guestId) {
            return { success: false, message: 'Unable to record prayer.' };
        }

        // Check if already prayed (uniqueness constraint per user or guest cookie)
        const existing = user
            ? await prisma.prayerAction.findUnique({
                where: { prayerRequestId_userId: { prayerRequestId: prayerId, userId: user.id } }
            })
            : await prisma.prayerAction.findUnique({
                where: { prayerRequestId_guestId: { prayerRequestId: prayerId, guestId: guestId! } }
            });

        if (existing) {
            return { success: false, message: 'You already prayed for this.' };
        }

        const tx: any[] = [
            prisma.prayerAction.create({
                data: {
                    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
                    prayerRequestId: prayerId,
                    userId: user?.id ?? null,
                    guestId,
                }
            }),
            prisma.prayerRequest.update({
                where: { id: prayerId },
                data: { prayerCount: { increment: 1 } }
            }),
        ];

        if (user) {
            tx.push(
                prisma.user.update({
                    where: { id: user.id },
                    data: { streakCount: { increment: 1 } }
                })
            );
        }

        await prisma.$transaction(tx);

        revalidatePath('/prayer-wall');
        return { success: true };
    } catch (error) {
        console.error('Error praying:', error);
        return { success: false };
    }
}

export async function markPrayerAnswered(prayerId: string) {
    try {
        const user = await getUserFromCookie();
        if (!user) {
            return { success: false, message: 'Unauthorized' };
        }
        const userId = user.id;

        // Check if user owns the prayer
        const prayer = await prisma.prayerRequest.findUnique({
            where: { id: prayerId },
            select: { userId: true }
        });

        if (!prayer || prayer.userId !== userId) {
            return { success: false, message: 'Unauthorized' };
        }

        await prisma.prayerRequest.update({
            where: { id: prayerId },
            data: {
                isAnswered: true,
                answeredAt: new Date()
            }
        });

        revalidatePath('/prayer-wall');
        return { success: true };
    } catch (error) {
        console.error('Error marking answered:', error);
        return { success: false, message: 'Failed to update prayer' };
    }
}

export async function reportPrayer(prayerId: string, reason: string) {
    try {
        const headersList = await headers();
        const { ip } = getClientIpHash(headersList);
        const rateLimit = checkRateLimit(ip, 'prayer_report', 5, 600);
        if (!rateLimit.allowed) {
            return { success: false, message: 'Too many reports submitted. Please try again later.' };
        }

        const user = await getUserFromCookie();
        const guestId = user ? null : await getGuestId(true);

        const validReasons = ['SPAM', 'HARASSMENT', 'INAPPROPRIATE_CONTENT', 'IMPERSONATION', 'MALICIOUS_LINKS', 'OTHER'];
        const reasonEnum = validReasons.includes(reason) ? reason : 'OTHER';

        await prisma.report.create({
            data: {
                reason: reasonEnum as any,
                status: 'PENDING',
                targetType: 'PRAYER_REQUEST',
                targetId: prayerId,
                reporterId: user?.id ?? null,
                reporterGuestId: guestId,
                description: `Reported for ${reason}`,
            }
        });

        revalidatePath('/admin/reports');
        revalidatePath('/admin/moderation');
        return { success: true, message: 'Report submitted for review' };
    } catch (error) {
        console.error('Error reporting:', error);
        return { success: false, message: 'Failed to submit report.' };
    }
}

export async function getUserPrayerRequests() {
    try {
        const user = await getUserFromCookie();
        if (!user) return [];

        const prayers = await prisma.prayerRequest.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                content: true,
                createdAt: true,
                isAnswered: true,
                answeredAt: true
            }
        });

        return prayers.map(p => ({
            ...p,
            date: new Date(p.createdAt).toLocaleDateString(),
            status: p.isAnswered ? 'ANSWERED' : 'ACTIVE'
        }));

    } catch (error) {
        console.error('Error fetching user prayers:', error);
        return [];
    }
}
