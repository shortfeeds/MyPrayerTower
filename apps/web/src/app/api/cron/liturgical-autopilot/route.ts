import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { resolveLiturgicalAutopilot } from '@/lib/liturgy/season-engine';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
    try {
        const authHeader = req.headers.get('authorization') || '';
        const cronSecret = process.env.CRON_SECRET || '';
        if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const state = resolveLiturgicalAutopilot(new Date());
        const existing = await db.systemSetting.findUnique({ where: { key: 'global_feast_banner' } }).catch(() => null);
        const current = existing?.value ? JSON.parse(existing.value) : null;

        // Respect manual admin override for 24 hours unless autopilot generated it
        const isManualRecent =
            current?.manualOverride &&
            current?.updatedAt &&
            Date.now() - new Date(current.updatedAt).getTime() < 24 * 60 * 60 * 1000;

        let updatedBanner = false;
        if (!isManualRecent && state.feastBanner) {
            await db.systemSetting.upsert({
                where: { key: 'global_feast_banner' },
                update: {
                    value: JSON.stringify({
                        enabled: true,
                        ...state.feastBanner,
                        manualOverride: false,
                        updatedAt: new Date().toISOString(),
                    }),
                },
                create: {
                    key: 'global_feast_banner',
                    value: JSON.stringify({
                        enabled: true,
                        ...state.feastBanner,
                        manualOverride: false,
                        updatedAt: new Date().toISOString(),
                    }),
                },
            });
            updatedBanner = true;
        }

        return NextResponse.json({ success: true, state, updatedBanner });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error?.message || 'Error' }, { status: 500 });
    }
}
