'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight } from 'lucide-react';

interface FeastBannerState {
    enabled: boolean;
    title: string;
    ctaLabel: string;
    ctaHref: string;
}

export function GlobalFeastBanner() {
    const [banner, setBanner] = useState<FeastBannerState | null>(null);

    useEffect(() => {
        fetch('/api/feast-banner')
            .then(r => (r.ok ? r.json() : null))
            .then(data => {
                if (data?.banner?.enabled && data.banner.title) {
                    setBanner(data.banner);
                }
            })
            .catch(() => {});
    }, []);

    if (!banner) return null;

    return (
        <div className="bg-gradient-to-r from-[#2A1D08] via-[#412D0B] to-[#2A1D08] border-b border-gold-400/40 py-2.5 px-4">
            <div className="container mx-auto max-w-5xl flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm text-[#FAF6EE]">
                <span className="inline-flex items-center gap-1.5 text-gold-300 font-bold">
                    <Sparkles className="w-4 h-4" />
                    {banner.title}
                </span>
                <Link
                    href={banner.ctaHref || '/rosary/room'}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gold-500 text-[#120E0A] font-extrabold text-[11px]"
                >
                    <span>{banner.ctaLabel || 'Pray Now'}</span>
                    <ArrowRight className="w-3 h-3" />
                </Link>
            </div>
        </div>
    );
}
