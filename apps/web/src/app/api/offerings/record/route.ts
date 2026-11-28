import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';
const KEY = 'recent_special_offerings';

export interface SpecialOfferingRecord {
    id: string;
    category: string;
    title: string;
    amountUsd: number;
    donor: string;
    details?: string;
    createdAt: string;
}

export async function GET() {
    try {
        const [record, interactions] = await Promise.all([
            db.systemSetting.findUnique({ where: { key: KEY } }).catch(() => null),
            (db as any).customerInteraction.groupBy({
                by: ['elementName'],
                where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
                _count: { id: true },
            }).catch(() => []),
        ]);

        const items: SpecialOfferingRecord[] = record?.value ? JSON.parse(record.value) : [];
        const totalUsd = items.reduce((s, x) => s + (Number(x.amountUsd) || 0), 0);
        const featureCounts: Record<string, number> = {};
        if (Array.isArray(interactions)) {
            for (const row of interactions) {
                if (row?.elementName) featureCounts[row.elementName] = row._count?.id || 0;
            }
        }
        return NextResponse.json({ success: true, items, totalUsd, featureCounts });
    } catch {
        return NextResponse.json({ success: true, items: [], totalUsd: 0, featureCounts: {} });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        const entry: SpecialOfferingRecord = {
            id: `off_${Date.now()}`,
            category: String(body.category || 'charity').trim(),
            title: String(body.title || 'Sanctuary Offering').trim(),
            amountUsd: Number(body.amountUsd || 0),
            donor: String(body.donor || 'Faithful Pilgrim').trim(),
            details: body.details ? String(body.details).trim() : undefined,
            createdAt: new Date().toISOString(),
        };

        const existing = await db.systemSetting.findUnique({ where: { key: KEY } }).catch(() => null);
        const list: SpecialOfferingRecord[] = existing?.value ? JSON.parse(existing.value) : [];
        const updated = [entry, ...list].slice(0, 200);

        await db.systemSetting.upsert({
            where: { key: KEY },
            update: { value: JSON.stringify(updated) },
            create: { key: KEY, value: JSON.stringify(updated) },
        });

        await (db as any).customerInteraction.create({
            data: {
                elementName: entry.title,
                category: entry.category,
                pageUrl: '/admin/frontend-control',
            },
        }).catch(() => null);

        return NextResponse.json({ success: true, entry });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error?.message || 'Error' }, { status: 500 });
    }
}
