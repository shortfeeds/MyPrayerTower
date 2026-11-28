import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';
const KEY = 'global_feast_banner';

const DEFAULT_BANNER = {
    enabled: false,
    title: '',
    ctaLabel: 'Join Prayer Room',
    ctaHref: '/rosary/room',
    updatedAt: '',
};

export async function GET() {
    try {
        const record = await db.systemSetting.findUnique({ where: { key: KEY } }).catch(() => null);
        if (!record?.value) {
            return NextResponse.json({ success: true, banner: DEFAULT_BANNER });
        }
        return NextResponse.json({ success: true, banner: JSON.parse(record.value) });
    } catch {
        return NextResponse.json({ success: true, banner: DEFAULT_BANNER });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        const banner = {
            enabled: Boolean(body.enabled),
            title: String(body.title || '').trim(),
            ctaLabel: String(body.ctaLabel || 'Join Prayer').trim(),
            ctaHref: String(body.ctaHref || '/rosary/room').trim(),
            updatedAt: new Date().toISOString(),
        };
        await db.systemSetting.upsert({
            where: { key: KEY },
            update: { value: JSON.stringify(banner) },
            create: { key: KEY, value: JSON.stringify(banner) },
        });
        return NextResponse.json({ success: true, banner });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error?.message || 'Error' }, { status: 500 });
    }
}
