'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sparkles, ExternalLink, BarChart3, CheckCircle2 } from 'lucide-react';

const FEATURES = [
    { label: 'Light Advent Wreath Candle', name: 'Interactive Advent Wreath', href: '/advent-wreath' },
    { label: 'Pray St Andrew Christmas Novena', name: 'St. Andrew Christmas Novena (15x)', href: '/christmas-novena' },
    { label: 'Listen O Antiphon', name: 'The 7 O Antiphons (EN/LA)', href: '/christmas-novena' },
    { label: 'Share Christmas Home Blessing', name: 'Crèche, Tree & Epiphany Blessings', href: '/christmas-blessings' },
    { label: 'Play Christmas Carol Audio', name: 'Adeste Fideles & Silent Night Room', href: '/christmas-carols' },
    { label: 'Star of Bethlehem Memorial', name: 'First Christmas in Heaven Memorial', href: '/remembrance-vault' },
    { label: 'Christmas Works of Mercy', name: 'Christmas Meal / Gift / Coat Drive', href: '/charity' },
    { label: '12 Days Christmas Mass', name: '12 Days of Christmas Mass Roll', href: '/mass-offerings' },
];

export default function AdminChristmasPage() {
    const [counts, setCounts] = useState<Record<string, number>>({});
    const [bannerPublished, setBannerPublished] = useState(false);

    useEffect(() => {
        fetch('/api/admin/christmas-stats')
            .then(r => (r.ok ? r.json() : null))
            .then(d => {
                if (d?.counts) setCounts(d.counts);
            })
            .catch(() => {});
    }, []);

    const publishChristmasBanner = async () => {
        const res = await fetch('/api/feast-banner', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                enabled: true,
                title: 'Advent & Christmas Season — Light the Advent Wreath & Pray the St. Andrew Novena',
                ctaLabel: 'Open Advent Wreath',
                ctaHref: '/advent-wreath',
            }),
        });
        if (res.ok) setBannerPublished(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Sparkles className="w-6 h-6 text-amber-600" />
                        Advent &amp; Christmas Season Hub
                    </h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Track engagement across all 7 seasonal features on Web &amp; Android (last 30 days).
                    </p>
                </div>
                <button
                    type="button"
                    onClick={publishChristmasBanner}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
                >
                    1-Click Activate Global Advent Banner
                </button>
            </div>

            {bannerPublished && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Global Advent &amp; Christmas Banner is now live on Website &amp; Android!
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {FEATURES.map(f => (
                    <div key={f.label} className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center justify-between gap-4">
                        <div>
                            <div className="text-sm font-bold text-gray-900">{f.name}</div>
                            <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-1.5">
                                <BarChart3 className="w-3.5 h-3.5 text-amber-600" />
                                <span>{(counts[f.label] ?? 0).toLocaleString()} tracked interactions (30d)</span>
                            </div>
                        </div>
                        <Link
                            href={f.href}
                            target="_blank"
                            className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-700 flex items-center gap-1"
                        >
                            <span>View</span>
                            <ExternalLink className="w-3 h-3" />
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}
