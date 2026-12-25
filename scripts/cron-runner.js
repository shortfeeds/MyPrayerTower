/**
 * PM2 Master Cron Runner for MyPrayerTower
 * Runs on Oracle Cloud alongside the Next.js server to automate all /api/cron/* jobs.
 */
const BASE_URL = process.env.CRON_BASE_URL || 'http://127.0.0.1:3005';
const CRON_SECRET = process.env.CRON_SECRET || '';

const JOBS = [
  { id: 'abandoned-offerings', path: '/api/cron/abandoned-offerings', intervalMs: 15 * 60 * 1000 },
  { id: 'liturgical-autopilot', path: '/api/cron/liturgical-autopilot', intervalMs: 60 * 60 * 1000 },
  { id: 'gospel', path: '/api/cron/gospel', intervalMs: 12 * 60 * 60 * 1000 },
  { id: 'angelus', path: '/api/cron/angelus', intervalMs: 6 * 60 * 60 * 1000 },
  { id: 'anniversary-reminders', path: '/api/cron/anniversary-reminders', intervalMs: 24 * 60 * 60 * 1000 },
  { id: 'liturgical-reminders', path: '/api/cron/liturgical-reminders', intervalMs: 12 * 60 * 60 * 1000 },
  { id: 'mercy', path: '/api/cron/mercy', intervalMs: 24 * 60 * 60 * 1000 },
  { id: 'sanctuary-lifecycle', path: '/api/cron/sanctuary-lifecycle', intervalMs: 6 * 60 * 60 * 1000 },
  { id: 'sunday-prep', path: '/api/cron/sunday-prep', intervalMs: 24 * 60 * 60 * 1000 },
  { id: 'indexnow', path: '/api/cron/indexnow', intervalMs: 24 * 60 * 60 * 1000 },
  { id: 'seo-health', path: '/api/cron/seo-health', intervalMs: 24 * 60 * 60 * 1000 },
];

async function triggerJob(job) {
  const startedAt = Date.now();
  try {
    const cfgRes = await fetch(`${BASE_URL}/api/admin/automation`).catch(() => null);
    if (cfgRes && cfgRes.ok) {
      const cfg = await cfgRes.json().catch(() => ({}));
      if (cfg?.paused?.[job.id]) {
        console.log(`[CRON] Skipping paused job: ${job.id}`);
        return;
      }
    }

    const res = await fetch(`${BASE_URL}${job.path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(CRON_SECRET ? { Authorization: `Bearer ${CRON_SECRET}` } : {}),
      },
    });
    const text = await res.text().catch(() => '');
    const durationMs = Date.now() - startedAt;
    console.log(`[CRON] ${job.id} -> ${res.status} (${durationMs}ms)`);

    await fetch(`${BASE_URL}/api/admin/automation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'record_run',
        jobId: job.id,
        status: res.ok ? 'OK' : `HTTP_${res.status}`,
        durationMs,
        summary: text.slice(0, 180),
      }),
    }).catch(() => {});
  } catch (err) {
    console.error(`[CRON] ${job.id} error:`, err?.message || err);
  }
}

console.log(`[CRON] Starting MyPrayerTower Automation Runner (${JOBS.length} jobs)...`);
JOBS.forEach((job, idx) => {
  setTimeout(() => triggerJob(job), 10000 + idx * 5000);
  setInterval(() => triggerJob(job), job.intervalMs);
});
