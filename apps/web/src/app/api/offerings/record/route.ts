import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';
const KEY = 'recent_special_offerings';

export interface SpecialOfferingRecord {
    id: string;
    status: 'ATTEMPTED' | 'COMPLETED';
    category: string;
    title: string;
    amountUsd: number;
    donor: string;
    email?: string;
    city?: string;
    country?: string;
    recipient?: string;
    intention?: string;
    mercyAddons?: string[];
    pageUrl?: string;
    language?: string;
    createdAt: string;
}

export async function GET() {
    try {
        const [record, interactions] = await Promise.all([
            db.systemSetting.findUnique({ where: { key: KEY } }).catch(() => null),
            (db as any).customerInteraction.groupBy({
                by: ['target'],
                where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
                _count: { id: true },
            }).catch(() => []),
        ]);

        const items: SpecialOfferingRecord[] = record?.value ? JSON.parse(record.value) : [];
        const totalUsd = items
            .filter(x => x.status !== 'ATTEMPTED')
            .reduce((s, x) => s + (Number(x.amountUsd) || 0), 0);

        const charityTotals: Record<string, number> = {};
        for (const it of items) {
            if (it.status !== 'ATTEMPTED' && it.title) {
                charityTotals[it.title] = (charityTotals[it.title] || 0) + (Number(it.amountUsd) || 0);
            }
        }
        const featureCounts: Record<string, number> = {};
        if (Array.isArray(interactions)) {
            for (const row of interactions) {
                if (row?.target) featureCounts[row.target] = row._count?.id || 0;
            }
        }
        return NextResponse.json({ success: true, items, totalUsd, charityTotals, featureCounts });
    } catch {
        return NextResponse.json({ success: true, items: [], totalUsd: 0, featureCounts: {} });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        const headerCountry =
            req.headers.get('cf-ipcountry') ||
            req.headers.get('x-vercel-ip-country') ||
            req.headers.get('x-country') ||
            '';
        const acceptLang = req.headers.get('accept-language')?.split(',')[0]?.trim() || '';

        const entry: SpecialOfferingRecord = {
            id: `off_${Date.now()}`,
            status: body.status === 'ATTEMPTED' ? 'ATTEMPTED' : 'COMPLETED',
            category: String(body.category || 'charity').trim(),
            title: String(body.title || 'Sanctuary Offering').trim(),
            amountUsd: Number(body.amountUsd || 0),
            donor: String(body.donor || 'Faithful Pilgrim').trim(),
            email: body.email ? String(body.email).trim() : undefined,
            city: body.city ? String(body.city).trim() : undefined,
            country: (body.country ? String(body.country).trim() : headerCountry) || undefined,
            recipient: body.recipient ? String(body.recipient).trim() : undefined,
            intention: body.intention ? String(body.intention).trim() : undefined,
            mercyAddons: Array.isArray(body.mercyAddons) ? body.mercyAddons : undefined,
            pageUrl: body.pageUrl ? String(body.pageUrl).trim() : undefined,
            language: (body.language ? String(body.language).trim() : acceptLang) || undefined,
            createdAt: new Date().toISOString(),
        };

        const existing = await db.systemSetting.findUnique({ where: { key: KEY } }).catch(() => null);
        const list: SpecialOfferingRecord[] = existing?.value ? JSON.parse(existing.value) : [];
        const updated = [entry, ...list].slice(0, 300);

        await db.systemSetting.upsert({
            where: { key: KEY },
            update: { value: JSON.stringify(updated) },
            create: { key: KEY, value: JSON.stringify(updated) },
        });

        await (db as any).customerInteraction.create({
            data: {
                target: `${entry.status === 'ATTEMPTED' ? 'Attempt' : 'Completed'}: ${entry.title}`.slice(0, 200),
                category: entry.category.slice(0, 100),
                path: entry.pageUrl || '/offerings',
                country: (entry.country || headerCountry || null)?.slice(0, 10) || null,
                metadata: { language: entry.language || 'en', amountUsd: entry.amountUsd },
            },
        }).catch(() => null);

        return NextResponse.json({ success: true, entry });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error?.message || 'Error' }, { status: 500 });
    }
}
