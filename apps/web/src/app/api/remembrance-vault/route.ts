import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';
const KEY = 'remembrance_vault_cloud';

export async function GET() {
    try {
        const rec = await db.systemSetting.findUnique({ where: { key: KEY } }).catch(() => null);
        return NextResponse.json({ success: true, items: rec?.value ? JSON.parse(rec.value) : [] });
    } catch {
        return NextResponse.json({ success: true, items: [] });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        if (!body.name) return NextResponse.json({ success: false, message: 'Name required' }, { status: 400 });

        const rec = await db.systemSetting.findUnique({ where: { key: KEY } }).catch(() => null);
        const list: any[] = rec?.value ? JSON.parse(rec.value) : [];
        const updated = [
            {
                id: `rv_${Date.now()}`,
                name: String(body.name).trim(),
                date: body.date ? String(body.date).trim() : '',
                note: body.note ? String(body.note).trim() : '',
                email: body.email ? String(body.email).trim() : '',
                remindersOn: body.remindersOn !== false,
                createdAt: new Date().toISOString(),
            },
            ...list,
        ].slice(0, 500);

        await db.systemSetting.upsert({
            where: { key: KEY },
            update: { value: JSON.stringify(updated) },
            create: { key: KEY, value: JSON.stringify(updated) },
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error?.message || 'Error' }, { status: 500 });
    }
}
