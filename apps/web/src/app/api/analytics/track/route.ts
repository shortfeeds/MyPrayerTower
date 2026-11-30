import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        
        const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 
                   req.headers.get('x-real-ip') || 
                   'unknown';
        const userAgent = req.headers.get('user-agent') || 'unknown';
        const acceptLang = req.headers.get('accept-language')?.split(',')[0]?.trim() || 'en';
        const regionFromLang = acceptLang.includes('-') ? acceptLang.split('-')[1]?.toUpperCase() : null;
        const headerCountry = req.headers.get('cf-ipcountry') || 
                        req.headers.get('x-vercel-ip-country') || 
                        req.headers.get('x-country') || 
                        regionFromLang ||
                        null;

        // Support array of events or single event payload
        const rawEvents = Array.isArray(body.events) ? body.events : [body];

        const records = rawEvents
            .filter((e: any) => {
                if (!e || (!e.target && !e.eventType)) return false;
                const path = String(e.path || e.screenName || '').toLowerCase();
                const target = String(e.target || e.action || '').toLowerCase();
                const category = String(e.category || '').toLowerCase();
                const eventType = String(e.eventType || '').toLowerCase();

                // STRICT: Only track genuine customer engagement buttons (sharing, downloads, interactions)
                if (eventType === 'screen_view' || category === 'navigation' || category === 'general') return false;
                if (/instance of|routesettings|notransitionpage|materialpage|pagebased/i.test(target)) return false;

                // STRICT: Never track any admin panel paths
                if (path.startsWith('/admin') || path.includes('/admin/')) return false;

                // STRICT: Skip sign in, login, close, dismiss, cancel buttons
                if (/sign in|sign-in|login|log in|logout|log out|close|dismiss|cancel|\bcancel\b/i.test(target)) return false;

                // STRICT: Skip administrative labels
                if (/edit user|abandoned|failed payment|total user|customer click/i.test(target)) return false;

                return true;
            })
            .map((e: any) => {
                const isScreenView = e.eventType === 'screen_view' || !!e.screenName;
                const eventType = isScreenView ? 'screen_view' : (e.eventType || 'click');
                const target = e.target || e.screenName || e.action || 'general_click';
                const category = e.category || (isScreenView ? 'navigation' : 'devotional');
                const path = e.path || e.screenClass || e.screenName || null;
                
                // Determine platform
                let platform = (e.platform || '').toLowerCase();
                if (!platform) {
                    if (/android/i.test(userAgent)) platform = 'android';
                    else if (/iphone|ipad|ipod/i.test(userAgent)) platform = 'ios';
                    else platform = 'web';
                }

                const lang = e.language || e.metadata?.language || acceptLang;
                const recordCountry = e.country || headerCountry;

                return {
                    platform,
                    eventType,
                    target: String(target).slice(0, 200),
                    category: String(category).slice(0, 100),
                    path: path ? String(path).slice(0, 500) : null,
                    metadata: { ...(e.metadata || e.parameters || {}), language: String(lang).slice(0, 20) },
                    clientId: e.clientId ? String(e.clientId).slice(0, 100) : null,
                    userId: e.userId ? String(e.userId).slice(0, 100) : null,
                    ipAddress: ip.slice(0, 60),
                    userAgent: userAgent.slice(0, 300),
                    country: recordCountry ? String(recordCountry).slice(0, 10) : null,
                };
            });

        if (records.length > 0) {
            await (db as any).customerInteraction.createMany({
                data: records,
            });
        }

        return NextResponse.json({
            success: true,
            trackedCount: records.length,
            trackedAt: new Date().toISOString(),
        });
    } catch (error) {
        console.error('[ANALYTICS] Tracking error:', error);
        return NextResponse.json({ success: false, error: 'Failed to record interaction' }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const days = parseInt(searchParams.get('days') || '7', 10);
        const sinceDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        const engagementWhere = {
            eventType: { not: 'screen_view' },
            category: { in: ['prayer', 'amen', 'candle', 'audio', 'offering', 'rosary', 'social', 'share', 'download', 'devotional'] },
            NOT: [
                { path: { startsWith: '/admin' } },
                { target: { contains: 'Instance Of' } },
                { target: { contains: 'RouteSettings' } },
                { target: { contains: 'NoTransitionPage' } },
                { target: { contains: 'MaterialPage' } },
            ],
        };

        // Fetch aggregated interaction data
        const [
            totalInteractions,
            todayInteractions,
            webClicks,
            appClicks,
            topTargets,
            recentInteractions
        ] = await Promise.all([
            (db as any).customerInteraction.count({ where: engagementWhere }),
            (db as any).customerInteraction.count({ where: { ...engagementWhere, createdAt: { gte: startOfToday } } }),
            (db as any).customerInteraction.count({ where: { ...engagementWhere, platform: 'web' } }),
            (db as any).customerInteraction.count({ where: { ...engagementWhere, platform: { in: ['android', 'ios'] } } }),
            (db as any).customerInteraction.groupBy({
                by: ['target', 'category', 'platform'],
                _count: { target: true },
                where: { ...engagementWhere, createdAt: { gte: sinceDate } },
                orderBy: { _count: { target: 'desc' } },
                take: 12,
            }),
            (db as any).customerInteraction.findMany({
                where: engagementWhere,
                take: 10,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true,
                    platform: true,
                    eventType: true,
                    target: true,
                    category: true,
                    path: true,
                    country: true,
                    createdAt: true,
                },
            }),
        ]);

        return NextResponse.json({
            totalInteractions,
            todayInteractions,
            webClicks,
            appClicks,
            topTargets: topTargets.map((t: any) => ({
                target: t.target,
                category: t.category,
                platform: t.platform,
                count: t._count.target,
            })),
            recentInteractions,
        });
    } catch (error) {
        console.error('[ANALYTICS] Fetch stats error:', error);
        return NextResponse.json({ error: 'Failed to load interaction stats' }, { status: 500 });
    }
}
