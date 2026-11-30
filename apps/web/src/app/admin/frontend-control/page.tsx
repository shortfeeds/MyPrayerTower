'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sliders, BarChart3, DollarSign, ExternalLink, Save, CheckCircle2, Layout } from 'lucide-react';

interface OfferingCfg {
    enabled: boolean;
    label: string;
    price: number;
}

interface SpecialRecord {
    id: string;
    status?: 'ATTEMPTED' | 'COMPLETED';
    category: string;
    title: string;
    amountUsd: number;
    donor: string;
    email?: string;
    city?: string;
    country?: string;
    recipient?: string;
    intention?: string;
    mercyAddons?: string[];
    language?: string;
    createdAt: string;
}

export default function AdminFrontendControlPage() {
    const [tab, setTab] = useState<'features' | 'sections' | 'offerings'>('features');
    const [features, setFeatures] = useState<Record<string, boolean>>({});
    const [sections, setSections] = useState<Record<string, boolean>>({});
    const [offerings, setOfferings] = useState<Record<string, OfferingCfg>>({});
    const [featureCounts, setFeatureCounts] = useState<Record<string, number>>({});
    const [records, setRecords] = useState<SpecialRecord[]>([]);
    const [totalUsd, setTotalUsd] = useState(0);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        Promise.all([
            fetch('/api/frontend-config').then(r => (r.ok ? r.json() : null)),
            fetch('/api/offerings/record').then(r => (r.ok ? r.json() : null)),
        ])
            .then(([cfgData, recData]) => {
                if (cfgData?.config) {
                    setFeatures(cfgData.config.features || {});
                    setSections(cfgData.config.sections || {});
                    setOfferings(cfgData.config.offerings || {});
                }
                if (recData) {
                    setFeatureCounts(recData.featureCounts || {});
                    setRecords(recData.items || []);
                    setTotalUsd(recData.totalUsd || 0);
                }
            })
            .catch(() => {});
    }, []);

    const saveAll = async (nextFeatures = features, nextSections = sections, nextOfferings = offerings) => {
        setSaved(false);
        const res = await fetch('/api/frontend-config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ features: nextFeatures, sections: nextSections, offerings: nextOfferings }),
        });
        if (res.ok) {
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        }
    };

    const toggleFeature = (path: string) => {
        const next = { ...features, [path]: !features[path] };
        setFeatures(next);
        saveAll(next, sections, offerings);
    };

    const toggleSection = (key: string) => {
        const next = { ...sections, [key]: !sections[key] };
        setSections(next);
        saveAll(features, next, offerings);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Sliders className="w-6 h-6 text-amber-600" />
                        Full Frontend Control, Tracking &amp; Offerings Hub
                    </h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Control every feature, homepage section, donation tier, and track live engagement &amp; offerings.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => saveAll()}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5"
                >
                    <Save className="w-4 h-4" /> Save All Changes
                </button>
            </div>

            {saved && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Frontend configuration saved and live across Website &amp; Android!
                </div>
            )}

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
                {[
                    { id: 'features', label: 'All Features & Live Tracking', icon: BarChart3 },
                    { id: 'sections', label: 'Homepage Sections Control', icon: Layout },
                    { id: 'offerings', label: 'All Donations & Offerings Ledger', icon: DollarSign },
                ].map(t => {
                    const Icon = t.icon;
                    return (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setTab(t.id as any)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                                tab === t.id ? 'bg-amber-600 text-white' : 'bg-white border border-gray-200 text-gray-700'
                            }`}
                        >
                            <Icon className="w-4 h-4" /> {t.label}
                        </button>
                    );
                })}
            </div>

            {/* TAB 1: FEATURES */}
            {tab === 'features' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(features).map(([path, enabled]) => (
                        <div key={path} className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                <div className="text-sm font-bold text-gray-900 truncate">{path}</div>
                                <div className="text-xs text-gray-500 mt-0.5">
                                    30d Clicks: <strong>{featureCounts[`Feature: ${path}`] ?? featureCounts[path] ?? 0}</strong>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <Link href={path} target="_blank" className="p-1.5 rounded-lg bg-gray-100 text-gray-600 hover:text-gray-900">
                                    <ExternalLink className="w-3.5 h-3.5" />
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => toggleFeature(path)}
                                    className={`px-3 py-1 rounded-full text-xs font-bold ${enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}
                                >
                                    {enabled ? 'ON' : 'OFF'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* TAB 2: HOMEPAGE SECTIONS */}
            {tab === 'sections' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Object.entries(sections).map(([key, enabled]) => (
                        <div key={key} className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center justify-between">
                            <div>
                                <div className="text-sm font-bold text-gray-900 capitalize">{key.replace(/([A-Z])/g, ' $1')}</div>
                                <div className="text-xs text-gray-500">Homepage section visibility</div>
                            </div>
                            <button
                                type="button"
                                onClick={() => toggleSection(key)}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold ${enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}
                            >
                                {enabled ? 'Visible' : 'Hidden'}
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* TAB 3: OFFERINGS CONTROL + LEDGER */}
            {tab === 'offerings' && (
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center justify-between">
                        <div>
                            <div className="text-xs font-bold uppercase text-gray-500">Tracked Special Offerings &amp; Charity Total</div>
                            <div className="text-3xl font-bold text-gray-900 mt-1">${totalUsd.toFixed(2)} USD</div>
                        </div>
                        <div className="text-xs text-gray-500">{records.length} recorded transactions</div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(offerings).map(([id, cfg]) => (
                            <div key={id} className="bg-white rounded-2xl border border-gray-200 p-4 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <input
                                        type="text"
                                        value={cfg.label}
                                        onChange={e => setOfferings(o => ({ ...o, [id]: { ...cfg, label: e.target.value } }))}
                                        className="flex-1 text-sm font-bold text-gray-900 border border-gray-200 rounded-lg px-2.5 py-1"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const next = { ...offerings, [id]: { ...cfg, enabled: !cfg.enabled } };
                                            setOfferings(next);
                                            saveAll(features, sections, next);
                                        }}
                                        className={`px-3 py-1 rounded-full text-xs font-bold ${cfg.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}
                                    >
                                        {cfg.enabled ? 'Active' : 'Disabled'}
                                    </button>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-gray-600">
                                    <span>Default Price ($):</span>
                                    <input
                                        type="number"
                                        value={cfg.price}
                                        onChange={e => setOfferings(o => ({ ...o, [id]: { ...cfg, price: Number(e.target.value) || 0 } }))}
                                        className="w-24 border border-gray-200 rounded-lg px-2 py-1 text-xs font-mono"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                        <div className="px-5 py-3 border-b border-gray-200 font-bold text-sm text-gray-900 flex items-center justify-between">
                            <span>All Donations, Offerings &amp; Form Attempts (Newest First)</span>
                            <span className="text-xs font-normal text-gray-500">
                                {records.filter(r => r.status === 'ATTEMPTED').length} attempts · {records.filter(r => r.status !== 'ATTEMPTED').length} completed
                            </span>
                        </div>
                        <div className="divide-y divide-gray-100">
                            {records.length === 0 ? (
                                <div className="p-6 text-center text-xs text-gray-500">No offerings or form attempts recorded yet.</div>
                            ) : (
                                records.map(r => (
                                    <div key={r.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                                        <div className="space-y-0.5">
                                            <div className="flex items-center gap-2">
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                    r.status === 'ATTEMPTED'
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-emerald-100 text-emerald-800'
                                                }`}>
                                                    {r.status || 'COMPLETED'}
                                                </span>
                                                <span className="font-bold text-gray-900">{r.title}</span>
                                            </div>
                                            <div className="text-gray-600">
                                                Donor: <strong>{r.donor}</strong>
                                                {r.email ? ` • ${r.email}` : ''}
                                                {r.country ? ` • Country: ${r.country}` : ''}
                                                {r.language ? ` • Lang: ${r.language}` : ''}
                                            </div>
                                            {(r.recipient || r.intention) && (
                                                <div className="text-gray-500">
                                                    {r.recipient ? `For: ${r.recipient}` : ''}
                                                    {r.recipient && r.intention ? ' — ' : ''}
                                                    {r.intention ? `"${r.intention}"` : ''}
                                                </div>
                                            )}
                                            <div className="text-[11px] text-gray-400">
                                                {r.category} • {new Date(r.createdAt).toLocaleString()}
                                                {r.mercyAddons?.length ? ` • Mercy Add-ons: ${r.mercyAddons.join(', ')}` : ''}
                                            </div>
                                        </div>
                                        <div className="font-mono font-bold text-emerald-700 shrink-0">${Number(r.amountUsd).toFixed(2)}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
