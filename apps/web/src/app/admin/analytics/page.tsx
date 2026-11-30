import { Suspense } from 'react';
import {
    Users,
    Heart,
    Church,
    Crown,
    Eye,
    MousePointer,
    TrendingUp,
    Calendar,
    BarChart3,
    Activity,
    Globe,
    Clock,
    DollarSign,
    CreditCard
} from 'lucide-react';
import { db } from '@/lib/db';

import Link from 'next/link';

export const dynamic = 'force-dynamic';

async function OverviewStats() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
        totalUsers,
        newUsersThisMonth,
        totalChurches,
        totalSaints,
        totalPrayers,
        newPrayersThisWeek,
        customerClicks,
        customerClicksToday,
        offeringRevenue,
        donationRevenue
    ] = await Promise.all([
        db.user.count(),
        db.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
        db.church.count(),
        db.saint.count(),
        db.prayerRequest.count(),
        db.prayerRequest.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
        (db as any).customerInteraction.count().catch(() => 0),
        (db as any).customerInteraction.count({ where: { createdAt: { gte: startOfToday } } }).catch(() => 0),
        db.massOffering.aggregate({ where: { status: 'PAID' }, _sum: { amount: true } }),
        db.platformDonation.aggregate({ where: { status: 'COMPLETED' }, _sum: { amount: true } })
    ]);

    const totalRevenueCents = (offeringRevenue._sum.amount || 0) + (donationRevenue._sum.amount || 0);
    const totalRevenue = totalRevenueCents / 100;

    const stats = [
        { label: 'Total Users', value: totalUsers.toLocaleString(), change: `+${newUsersThisMonth} this month`, icon: Users, color: 'text-blue-600' },
        { label: 'Customer Clicks', value: customerClicks.toLocaleString(), change: `+${customerClicksToday} today (Web/App)`, icon: MousePointer, color: 'text-purple-600' },
        { label: 'Revenue', value: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalRevenue), change: 'Total platform sales', icon: DollarSign, color: 'text-emerald-600' },
        { label: 'Prayer Requests', value: totalPrayers.toLocaleString(), change: `+${newPrayersThisWeek} this week`, icon: Heart, color: 'text-rose-600' },
        { label: 'Churches', value: totalChurches.toLocaleString(), change: 'Active listings', icon: Church, color: 'text-indigo-600' },
        { label: 'Saints', value: totalSaints.toLocaleString(), change: 'In database', icon: Crown, color: 'text-amber-600' },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {stats.map(stat => (
                <div key={stat.label} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm transition-all hover:shadow-md">
                    <div className="flex items-center gap-2 mb-3">
                        <div className={`p-2 rounded-lg bg-gray-50`}>
                            <stat.icon className={`w-4 h-4 ${stat.color}`} />
                        </div>
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{stat.label}</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 tracking-tight">{stat.value}</p>
                    <p className="text-[10px] font-medium text-gray-400 mt-2 flex items-center gap-1 uppercase">
                        {stat.change}
                    </p>
                </div>
            ))}
        </div>
    );
}

async function UserGrowthChart() {
    // Get user signups by month for the past 6 months
    const months = [];
    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const start = new Date(date.getFullYear(), date.getMonth(), 1);
        const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);

        const count = await db.user.count({
            where: {
                createdAt: { gte: start, lte: end }
            }
        });

        months.push({
            name: date.toLocaleDateString('en-US', { month: 'short' }),
            count
        });
    }

    const maxCount = Math.max(...months.map(m => m.count), 1);

    return (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">User Growth</h3>
                    <p className="text-sm text-gray-400 mt-0.5">New registrations per month</p>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-semibold">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Active Growth</span>
                </div>
            </div>

            <div className="flex items-end gap-3 sm:gap-4 h-48 px-2">
                {months.map((month, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center group">
                        <div className="w-full flex flex-col items-center relative">
                            <span className="absolute -top-7 text-[10px] font-bold text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white px-1.5 py-0.5 rounded">
                                {month.count}
                            </span>
                            <div
                                className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg transition-all duration-300 group-hover:from-blue-700 group-hover:to-blue-500 shadow-sm"
                                style={{ height: `${(month.count / maxCount) * 160}px`, minHeight: '8px' }}
                            />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 mt-3 uppercase tracking-tighter">{month.name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

async function PrayerActivity() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const start = new Date(date.setHours(0, 0, 0, 0));
        const end = new Date(date.setHours(23, 59, 59, 999));

        const count = await db.prayerRequest.count({
            where: {
                createdAt: { gte: start, lte: end }
            }
        });

        days.push({
            name: date.toLocaleDateString('en-US', { weekday: 'short' }),
            count
        });
    }

    const maxCount = Math.max(...days.map(d => d.count), 1);

    return (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="font-bold text-gray-900">Prayer Activity</h3>
                    <p className="text-sm text-gray-500">Requests per day (last 7 days)</p>
                </div>
            </div>

            <div className="flex items-end gap-4 h-48">
                {days.map((day, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center">
                        <div className="w-full flex flex-col items-center">
                            <span className="text-sm font-medium text-gray-900 mb-2">{day.count}</span>
                            <div
                                className="w-full bg-gradient-to-t from-rose-500 to-rose-400 rounded-t-lg"
                                style={{ height: `${(day.count / maxCount) * 160}px`, minHeight: '8px' }}
                            />
                        </div>
                        <span className="text-xs text-gray-500 mt-2">{day.name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

async function TopCountries() {
    const countries = await db.church.groupBy({
        by: ['country'],
        _count: { country: true },
        orderBy: { _count: { country: 'desc' } },
        take: 10
    });

    const total = countries.reduce((sum, c) => sum + (c._count?.country || 0), 0);

    return (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="font-bold text-gray-900">Churches by Country</h3>
                    <p className="text-sm text-gray-500">Top 10 countries</p>
                </div>
                <Globe className="w-5 h-5 text-gray-400" />
            </div>

            <div className="space-y-3">
                {countries.slice(0, 10).map((country, i) => {
                    const count = country._count?.country || 0;
                    const percent = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
                    return (
                        <div key={i}>
                            <div className="flex items-center justify-between text-sm mb-1">
                                <span className="text-gray-700">{country.country || 'Unknown'}</span>
                                <span className="text-gray-500">{count.toLocaleString()} ({percent}%)</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-indigo-500 rounded-full"
                                    style={{ width: `${percent}%` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

async function RecentMetrics() {
    const today = new Date();
    const yesterday = new Date(today.setDate(today.getDate() - 1));

    const [todayUsers, todayPrayers] = await Promise.all([
        db.user.count({ where: { createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } } }),
        db.prayerRequest.count({ where: { createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } } })
    ]);

    const metrics = [
        { label: 'New Users Today', value: todayUsers, icon: Users },
        { label: 'Prayers Today', value: todayPrayers, icon: Heart },
    ];

    return (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="font-bold text-gray-900">Today's Metrics</h3>
                    <p className="text-sm text-gray-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                </div>
                <Clock className="w-5 h-5 text-gray-400" />
            </div>

            <div className="grid grid-cols-2 gap-4">
                {metrics.map((metric, i) => (
                    <div key={i} className="p-4 bg-gray-50 rounded-xl text-center">
                        <metric.icon className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                        <p className="text-xs text-gray-500">{metric.label}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

async function VisitorCountriesAndLanguages() {
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const rows = await (db as any).customerInteraction.findMany({
        where: { createdAt: { gte: since } },
        select: { country: true, metadata: true },
        orderBy: { createdAt: 'desc' },
        take: 1000,
    }).catch(() => []);

    const countryCounts: Record<string, number> = {};
    const langCounts: Record<string, number> = {};

    for (const r of rows) {
        const c = (r.country || 'Unknown').toUpperCase();
        countryCounts[c] = (countryCounts[c] || 0) + 1;
        const lang = String((r.metadata as any)?.language || 'en').toLowerCase();
        langCounts[lang] = (langCounts[lang] || 0) + 1;
    }

    const topCountries = Object.entries(countryCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const topLangs = Object.entries(langCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);

    return (
        <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-bold text-gray-900 mb-1">Visitor Countries (30d)</h3>
                <p className="text-xs text-gray-500 mb-4">Captured from user interactions &amp; offerings</p>
                <div className="space-y-2.5">
                    {topCountries.length === 0 ? (
                        <p className="text-xs text-gray-400">No country data recorded yet.</p>
                    ) : topCountries.map(([country, count]) => (
                        <div key={country} className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-gray-700">{country}</span>
                            <span className="font-mono text-gray-500">{count}</span>
                        </div>
                    ))}
                </div>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-bold text-gray-900 mb-1">Website Languages Used (30d)</h3>
                <p className="text-xs text-gray-500 mb-4">Browser locale &amp; Google Translate selection</p>
                <div className="space-y-2.5">
                    {topLangs.length === 0 ? (
                        <p className="text-xs text-gray-400">No language data recorded yet.</p>
                    ) : topLangs.map(([lang, count]) => (
                        <div key={lang} className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-gray-700 uppercase">{lang}</span>
                            <span className="font-mono text-gray-500">{count}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function AdminAnalyticsPage() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
                    <p className="text-gray-500 mt-1">Platform performance and customer engagement insights</p>
                </div>
                <Link
                    href="/admin/interactions"
                    className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors"
                >
                    <MousePointer className="w-4 h-4" />
                    <span>Customer Clicks &amp; Actions Ledger →</span>
                </Link>
            </div>

            {/* Overview Stats */}
            <Suspense fallback={<div className="h-24 bg-gray-100 rounded-xl animate-pulse" />}>
                <OverviewStats />
            </Suspense>

            {/* Charts Grid */}
            <div className="grid lg:grid-cols-2 gap-6">
                <Suspense fallback={<div className="h-80 bg-gray-100 rounded-2xl animate-pulse" />}>
                    <UserGrowthChart />
                </Suspense>
                <Suspense fallback={<div className="h-80 bg-gray-100 rounded-2xl animate-pulse" />}>
                    <PrayerActivity />
                </Suspense>
            </div>

            {/* Bottom Grid */}
            <div className="grid lg:grid-cols-2 gap-6">
                <Suspense fallback={<div className="h-80 bg-gray-100 rounded-2xl animate-pulse" />}>
                    <TopCountries />
                </Suspense>
                <Suspense fallback={<div className="h-80 bg-gray-100 rounded-2xl animate-pulse" />}>
                    <RecentMetrics />
                </Suspense>
            </div>

            <Suspense fallback={<div className="h-56 bg-gray-100 rounded-2xl animate-pulse" />}>
                <VisitorCountriesAndLanguages />
            </Suspense>
        </div>
    );
}
