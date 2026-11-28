import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';
const KEY = 'frontend_full_control';

export const DEFAULT_FRONTEND_CONTROL = {
    features: {
        '/lectio-divina': true,
        '/night-prayer': true,
        '/missal': true,
        '/rosary/room': true,
        '/ask-catechism': true,
        '/blessings/studio': true,
        '/adoration': true,
        '/patron-saint-quiz': true,
        '/confession-prep': true,
        '/remembrance-vault': true,
        '/almsgiving': true,
        '/advent-wreath': true,
        '/christmas-novena': true,
        '/christmas-blessings': true,
        '/christmas-carols': true,
        '/liturgical-calendar': true,
        '/classics': true,
        '/prayer-circle': true,
        '/sacraments/guide': true,
        '/milestones': true,
        '/classroom': true,
        '/priest-blessings': true,
        '/for-churches/poster': true,
        '/charity': true,
        '/for-churches/featured': true,
    } as Record<string, boolean>,
    sections: {
        feastBanner: true,
        ticker: true,
        morningRoutine: true,
        gateways: true,
        pathwaysStrip: true,
        sponsoredEvents: true,
        perpetualOfferings: true,
        memorialsWall: true,
    } as Record<string, boolean>,
    offerings: {
        charity_meals: { enabled: true, label: 'Meals for Parish Families & Orphanages', price: 25 },
        charity_priests: { enabled: true, label: 'Support Rural Priests & Seminarians', price: 35 },
        charity_rosaries: { enabled: true, label: 'Free Rosaries & Bibles for Hospitals', price: 30 },
        charity_christmas: { enabled: true, label: 'Christmas Works of Mercy Drive', price: 25 },
        sanctuary_guardian: { enabled: true, label: 'Monthly Sanctuary Guardian', price: 10 },
        chapel_lamp: { enabled: true, label: 'Mission Chapel Sanctuary Lamp & Flowers', price: 25 },
        day_of_prayer: { enabled: true, label: 'Sponsor a Day of Sanctuary Prayer', price: 150 },
        audio_patronage: { enabled: true, label: 'Sacred Audio Devotion Patronage', price: 50 },
        star_memorial: { enabled: true, label: 'Star of Bethlehem / All Souls Plaque', price: 50 },
        keepsake_pdf: { enabled: true, label: 'Printable Gold-Foil Keepsake Certificate', price: 7 },
        holy_hour: { enabled: true, label: 'Sponsor a Holy Hour for Vocations', price: 10 },
        classic_chapter: { enabled: true, label: 'Sponsor a Classic Book Chapter', price: 35 },
        thank_priest: { enabled: true, label: 'Thank-a-Priest Stipend', price: 15 },
        mercy_addon: { enabled: true, label: '1-Click Prayer + Mercy Add-On', price: 3 },
        parish_pass: { enabled: true, label: 'Parish & School Sanctuary Pass', price: 149 },
        featured_retreat: { enabled: true, label: 'Featured Retreats, Shrines & Pilgrimages', price: 79 },
    } as Record<string, { enabled: boolean; label: string; price: number }>,
};

export async function GET() {
    try {
        const record = await db.systemSetting.findUnique({ where: { key: KEY } }).catch(() => null);
        if (!record?.value) {
            return NextResponse.json({ success: true, config: DEFAULT_FRONTEND_CONTROL });
        }
        const parsed = JSON.parse(record.value);
        return NextResponse.json({
            success: true,
            config: {
                features: { ...DEFAULT_FRONTEND_CONTROL.features, ...(parsed.features || {}) },
                sections: { ...DEFAULT_FRONTEND_CONTROL.sections, ...(parsed.sections || {}) },
                offerings: { ...DEFAULT_FRONTEND_CONTROL.offerings, ...(parsed.offerings || {}) },
            },
        });
    } catch {
        return NextResponse.json({ success: true, config: DEFAULT_FRONTEND_CONTROL });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        const existing = await db.systemSetting.findUnique({ where: { key: KEY } }).catch(() => null);
        const current = existing?.value ? JSON.parse(existing.value) : DEFAULT_FRONTEND_CONTROL;
        const next = {
            features: { ...DEFAULT_FRONTEND_CONTROL.features, ...(current.features || {}), ...(body.features || {}) },
            sections: { ...DEFAULT_FRONTEND_CONTROL.sections, ...(current.sections || {}), ...(body.sections || {}) },
            offerings: { ...DEFAULT_FRONTEND_CONTROL.offerings, ...(current.offerings || {}), ...(body.offerings || {}) },
        };
        await db.systemSetting.upsert({
            where: { key: KEY },
            update: { value: JSON.stringify(next) },
            create: { key: KEY, value: JSON.stringify(next) },
        });
        return NextResponse.json({ success: true, config: next });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error?.message || 'Error' }, { status: 500 });
    }
}
