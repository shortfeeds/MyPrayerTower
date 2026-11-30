import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

const STATUS_KEY = 'automation_job_status';
const PAUSED_KEY = 'automation_paused_jobs';

const JOB_CATALOG = [
    { id: 'liturgical-autopilot', name: 'Liturgical Season & Feast Banner Autopilot', schedule: 'Hourly', path: '/api/cron/liturgical-autopilot' },
    { id: 'abandoned-offerings', name: 'Abandoned Offering Lead Follow-Up', schedule: 'Every 15 min', path: '/api/cron/abandoned-offerings' },
    { id: 'gospel', name: 'Daily Gospel & Readings Sync', schedule: 'Every 12 hours', path: '/api/cron/gospel' },
    { id: 'angelus', name: 'Angelus Bell Push & Broadcast', schedule: '6am / 12pm / 6pm', path: '/api/cron/angelus' },
    { id: 'anniversary-reminders', name: 'Remembrance Vault Anniversary Alerts', schedule: 'Daily 8:00 AM', path: '/api/cron/anniversary-reminders' },
    { id: 'liturgical-reminders', name: 'Feast Day Reminders', schedule: 'Every 12 hours', path: '/api/cron/liturgical-reminders' },
    { id: 'mercy', name: 'Works of Mercy & Almsgiving Nudges', schedule: 'Daily 9:00 PM', path: '/api/cron/mercy' },
    { id: 'sanctuary-lifecycle', name: 'Candle Vigil Lifecycle & Expiry', schedule: 'Every 6 hours', path: '/api/cron/sanctuary-lifecycle' },
    { id: 'sunday-prep', name: 'Saturday Sunday Mass Prep Digest', schedule: 'Weekly (Sat)', path: '/api/cron/sunday-prep' },
    { id: 'indexnow', name: 'Auto IndexNow & Bing Submission', schedule: 'Daily 3:00 AM', path: '/api/cron/indexnow' },
    { id: 'seo-health', name: 'SEO URL & Sitemap Health Check', schedule: 'Daily 3:00 AM', path: '/api/cron/seo-health' },
];

export async function GET() {
    try {
        const [statusRec, pausedRec] = await Promise.all([
            db.systemSetting.findUnique({ where: { key: STATUS_KEY } }).catch(() => null),
            db.systemSetting.findUnique({ where: { key: PAUSED_KEY } }).catch(() => null),
        ]);
        const runs = statusRec?.value ? JSON.parse(statusRec.value) : {};
        const paused = pausedRec?.value ? JSON.parse(pausedRec.value) : {};
        return NextResponse.json({ success: true, jobs: JOB_CATALOG, runs, paused });
    } catch {
        return NextResponse.json({ success: true, jobs: JOB_CATALOG, runs: {}, paused: {} });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        const action = body.action;

        if (action === 'toggle_pause' && body.jobId) {
            const pausedRec = await db.systemSetting.findUnique({ where: { key: PAUSED_KEY } }).catch(() => null);
            const paused = pausedRec?.value ? JSON.parse(pausedRec.value) : {};
            paused[body.jobId] = !paused[body.jobId];
            await db.systemSetting.upsert({
                where: { key: PAUSED_KEY },
                update: { value: JSON.stringify(paused) },
                create: { key: PAUSED_KEY, value: JSON.stringify(paused) },
            });
            return NextResponse.json({ success: true, paused });
        }

        if (action === 'record_run' && body.jobId) {
            const statusRec = await db.systemSetting.findUnique({ where: { key: STATUS_KEY } }).catch(() => null);
            const runs = statusRec?.value ? JSON.parse(statusRec.value) : {};
            runs[body.jobId] = {
                lastRunAt: new Date().toISOString(),
                status: body.status || 'OK',
                durationMs: body.durationMs || 0,
                summary: body.summary || '',
            };
            await db.systemSetting.upsert({
                where: { key: STATUS_KEY },
                update: { value: JSON.stringify(runs) },
                create: { key: STATUS_KEY, value: JSON.stringify(runs) },
            });
            return NextResponse.json({ success: true, runs });
        }

        if (action === 'run_now' && body.jobId) {
            const job = JOB_CATALOG.find(j => j.id === body.jobId);
            if (!job) return NextResponse.json({ success: false, message: 'Unknown job' }, { status: 404 });

            const origin = req.nextUrl.origin;
            const startedAt = Date.now();
            const cronSecret = process.env.CRON_SECRET || '';
            const res = await fetch(`${origin}${job.path}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(cronSecret ? { Authorization: `Bearer ${cronSecret}` } : {}),
                },
            });
            const summary = await res.text().catch(() => '');
            const durationMs = Date.now() - startedAt;

            const statusRec = await db.systemSetting.findUnique({ where: { key: STATUS_KEY } }).catch(() => null);
            const runs = statusRec?.value ? JSON.parse(statusRec.value) : {};
            runs[job.id] = {
                lastRunAt: new Date().toISOString(),
                status: res.ok ? 'OK' : `HTTP_${res.status}`,
                durationMs,
                summary: summary.slice(0, 180),
            };
            await db.systemSetting.upsert({
                where: { key: STATUS_KEY },
                update: { value: JSON.stringify(runs) },
                create: { key: STATUS_KEY, value: JSON.stringify(runs) },
            });

            return NextResponse.json({ success: true, run: runs[job.id] });
        }

        return NextResponse.json({ success: false, message: 'Invalid action' }, { status: 400 });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error?.message || 'Error' }, { status: 500 });
    }
}
