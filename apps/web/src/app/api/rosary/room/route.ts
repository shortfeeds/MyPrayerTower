import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    try {
        const code = (req.nextUrl.searchParams.get('code') || '').trim().toUpperCase();
        if (!code) {
            return NextResponse.json({ success: false, message: 'Room code required' }, { status: 400 });
        }
        const key = `rosary_room_${code}`;
        const record = await db.systemSetting.findUnique({ where: { key } }).catch(() => null);
        if (!record?.value) {
            return NextResponse.json({
                success: true,
                room: {
                    code,
                    mystery: 'Joyful Mysteries',
                    decade: 1,
                    bead: 1,
                    participants: 1,
                    leaderName: 'Sanctuary Pilgrim',
                    updatedAt: new Date().toISOString(),
                },
            });
        }
        return NextResponse.json({ success: true, room: JSON.parse(record.value) });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error?.message || 'Error' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        const code = String(body.code || `MPT${Math.floor(100 + Math.random() * 900)}`).trim().toUpperCase();
        const key = `rosary_room_${code}`;
        const existing = await db.systemSetting.findUnique({ where: { key } }).catch(() => null);
        const current = existing?.value
            ? JSON.parse(existing.value)
            : {
                  code,
                  mystery: 'Joyful Mysteries',
                  decade: 1,
                  bead: 1,
                  participants: 1,
                  leaderName: 'Sanctuary Pilgrim',
              };

        const nextRoom = {
            code,
            mystery: body.mystery || current.mystery,
            decade: typeof body.decade === 'number' ? body.decade : current.decade,
            bead: typeof body.bead === 'number' ? body.bead : current.bead,
            participants: body.join ? (current.participants || 1) + 1 : (current.participants || 1),
            leaderName: body.leaderName || current.leaderName,
            updatedAt: new Date().toISOString(),
        };

        await db.systemSetting.upsert({
            where: { key },
            update: { value: JSON.stringify(nextRoom) },
            create: { key, value: JSON.stringify(nextRoom) },
        });

        return NextResponse.json({ success: true, room: nextRoom });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error?.message || 'Error' }, { status: 500 });
    }
}
