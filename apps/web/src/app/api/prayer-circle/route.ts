import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    try {
        const circle = (req.nextUrl.searchParams.get('circle') || 'Our Family Prayer Circle').trim();
        const key = `prayer_circle_${circle.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 60)}`;
        const rec = await db.systemSetting.findUnique({ where: { key } }).catch(() => null);
        return NextResponse.json({ success: true, items: rec?.value ? JSON.parse(rec.value) : [] });
    } catch {
        return NextResponse.json({ success: true, items: [] });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        const circle = String(body.circle || 'Our Family Prayer Circle').trim();
        const key = `prayer_circle_${circle.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 60)}`;
        const rec = await db.systemSetting.findUnique({ where: { key } }).catch(() => null);
        let items: any[] = rec?.value ? JSON.parse(rec.value) : [];

        if (body.action === 'amen' && body.id) {
            items = items.map(x => (x.id === body.id ? { ...x, amens: (x.amens || 1) + 1 } : x));
        } else if (body.text) {
            items = [
                {
                    id: `fc_${Date.now()}`,
                    author: String(body.author || 'Family Member').trim(),
                    text: String(body.text).trim(),
                    amens: 1,
                },
                ...items,
            ].slice(0, 100);
        }

        await db.systemSetting.upsert({
            where: { key },
            update: { value: JSON.stringify(items) },
            create: { key, value: JSON.stringify(items) },
        });
        return NextResponse.json({ success: true, items });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error?.message || 'Error' }, { status: 500 });
    }
}
