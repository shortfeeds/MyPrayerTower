import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const TARGETS = [
    'https://www.myprayertower.com/',
    'https://www.myprayertower.com/candles',
    'https://www.myprayertower.com/rosary',
    'https://www.myprayertower.com/readings',
    'https://www.myprayertower.com/saints',
    'https://www.myprayertower.com/prayers',
    'https://www.myprayertower.com/sanctuary/es',
    'https://www.myprayertower.com/api/feeds/rosary-rss',
];

export async function GET(req: NextRequest) {
    const authHeader = req.headers.get('authorization') || '';
    const cronSecret = process.env.CRON_SECRET || '';
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const checks = await Promise.all(
        TARGETS.map(async url => {
            try {
                const res = await fetch(url, { method: 'HEAD', cache: 'no-store' });
                return { url, status: res.status, ok: res.ok };
            } catch (err: any) {
                return { url, status: 0, ok: false, error: err?.message || 'Fetch error' };
            }
        })
    );

    const failing = checks.filter(c => !c.ok);
    return NextResponse.json({
        success: failing.length === 0,
        checkedAt: new Date().toISOString(),
        total: checks.length,
        failingCount: failing.length,
        checks,
    });
}

export async function POST(req: NextRequest) {
    return GET(req);
}
