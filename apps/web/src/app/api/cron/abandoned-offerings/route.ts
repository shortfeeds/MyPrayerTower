import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';
const KEY = 'recent_special_offerings';

export async function POST(req: NextRequest) {
    try {
        const authHeader = req.headers.get('authorization') || '';
        const cronSecret = process.env.CRON_SECRET || '';
        if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const record = await db.systemSetting.findUnique({ where: { key: KEY } }).catch(() => null);
        const list: any[] = record?.value ? JSON.parse(record.value) : [];
        const twoHoursAgo = Date.now() - 2 * 60 * 60 * 1000;

        const completedKeys = new Set(
            list
                .filter(x => x.status !== 'ATTEMPTED' && x.email)
                .map(x => `${String(x.email).toLowerCase()}::${x.title}`)
        );

        let sentCount = 0;
        const updated = [...list];

        if (process.env.SMTP_HOST) {
            const nodemailer = await import('nodemailer');
            const transporter = nodemailer.default.createTransport({
                host: process.env.SMTP_HOST,
                port: Number(process.env.SMTP_PORT || 587),
                secure: process.env.SMTP_SECURE === 'true',
                auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
            });

            for (let i = 0; i < updated.length; i++) {
                const item = updated[i];
                if (
                    item.status === 'ATTEMPTED' &&
                    item.email &&
                    !item.remindedAt &&
                    new Date(item.createdAt).getTime() < twoHoursAgo &&
                    !completedKeys.has(`${String(item.email).toLowerCase()}::${item.title}`)
                ) {
                    await transporter.sendMail({
                        from: `"MyPrayerTower Sanctuary" <${process.env.SMTP_USER || 'no-reply@myprayertower.com'}>`,
                        to: item.email,
                        subject: `Complete Your Sanctuary Offering — ${item.title}`,
                        html: `<div style="background:#120E0A;color:#FAF6EE;padding:28px;border-radius:14px;font-family:Georgia,serif;max-width:560px;margin:0 auto;border:1px solid #D4AF37;">
                            <h2 style="color:#D4AF37;">Peace be with you, ${item.donor || 'Friend'}</h2>
                            <p style="font-family:sans-serif;font-size:14px;line-height:1.6;">We noticed you began preparing your offering for <strong>${item.title}</strong>. Whenever you are ready, you may return to complete it or offer a free candle before the altar.</p>
                            <p style="margin-top:20px;"><a href="https://www.myprayertower.com${item.pageUrl || '/charity'}" style="background:#D4AF37;color:#120E0A;padding:10px 22px;border-radius:999px;text-decoration:none;font-family:sans-serif;font-weight:bold;font-size:13px;">Return to Sanctuary</a></p>
                        </div>`,
                    }).catch(() => {});
                    updated[i] = { ...item, remindedAt: new Date().toISOString() };
                    sentCount++;
                    if (sentCount >= 25) break;
                }
            }

            if (sentCount > 0) {
                await db.systemSetting.upsert({
                    where: { key: KEY },
                    update: { value: JSON.stringify(updated) },
                    create: { key: KEY, value: JSON.stringify(updated) },
                });
            }
        }

        return NextResponse.json({ success: true, sentCount });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error?.message || 'Error' }, { status: 500 });
    }
}
