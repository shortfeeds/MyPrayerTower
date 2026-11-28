import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

const TRACKED_LABELS = [
    'Light Advent Wreath Candle',
    'Pray St Andrew Christmas Novena',
    'Listen O Antiphon',
    'Share Christmas Home Blessing',
    'Play Christmas Carol Audio',
    'Star of Bethlehem Memorial',
    'Christmas Works of Mercy',
    '12 Days Christmas Mass',
];

export async function GET() {
    try {
        const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const rows = await (db as any).customerInteraction.groupBy({
            by: ['elementName'],
            where: {
                elementName: { in: TRACKED_LABELS },
                createdAt: { gte: since },
            },
            _count: { id: true },
        }).catch(() => []);

        const counts: Record<string, number> = {};
        for (const label of TRACKED_LABELS) counts[label] = 0;
        if (Array.isArray(rows)) {
            for (const r of rows) {
                if (r?.elementName) counts[r.elementName] = r._count?.id || 0;
            }
        }
        return NextResponse.json({ success: true, counts });
    } catch {
        return NextResponse.json({ success: true, counts: {} });
    }
}
