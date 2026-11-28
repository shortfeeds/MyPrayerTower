'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { BookOpen, Moon, Church, Users, Search, Sparkles, Calendar, QrCode, HeartHandshake } from 'lucide-react';

const PATHWAYS = [
    { href: '/lectio-divina', title: 'Lectio Divina', desc: '4-step Scripture prayer', icon: BookOpen },
    { href: '/night-prayer', title: 'Night Prayer & Sleep', desc: 'Compline & Sleep Timer', icon: Moon },
    { href: '/missal', title: 'Pew Missal (EN / LA)', desc: 'Follow Holy Mass', icon: Church },
    { href: '/rosary/room', title: 'Family Rosary Room', desc: 'Pray live together', icon: Users },
    { href: '/ask-catechism', title: 'Ask the Catechism', desc: 'Cited CCC answers', icon: Search },
    { href: '/blessings/studio', title: 'Blessing Card Studio', desc: 'Free shareable cards', icon: Sparkles },
    { href: '/adoration', title: 'Eucharistic Adoration', desc: '15–60m Holy Hour', icon: Sparkles },
    { href: '/patron-saint-quiz', title: 'Patron Saint Quiz', desc: 'Find your intercessor', icon: Sparkles },
    { href: '/confession-prep', title: 'Confession Prep', desc: 'Private examen & date', icon: BookOpen },
    { href: '/remembrance-vault', title: 'Remembrance Vault', desc: 'Save loved ones dates', icon: Calendar },
    { href: '/almsgiving', title: 'Almsgiving Jar', desc: 'Lent & Advent mercy', icon: HeartHandshake },
    { href: '/advent-wreath', title: 'Advent Wreath', desc: '4 Sundays of Advent', icon: Sparkles },
    { href: '/christmas-novena', title: 'Christmas Novena', desc: 'St. Andrew & O Antiphons', icon: Sparkles },
    { href: '/christmas-blessings', title: 'Crèche & Epiphany', desc: 'Home & tree blessings', icon: Church },
    { href: '/christmas-carols', title: 'Christmas Carols', desc: 'Adeste Fideles & Silent Night', icon: Moon },
    { href: '/liturgical-calendar', title: 'Feast Calendar', desc: 'Holy days & reminders', icon: Calendar },
    { href: '/classics', title: 'Catholic Classics', desc: '5-min spiritual reads', icon: BookOpen },
    { href: '/prayer-circle', title: 'Family Prayer Circle', desc: 'Private group intentions', icon: Users },
    { href: '/sacraments/guide', title: 'Sacrament Prep', desc: 'Baptism, Marriage, RCIA', icon: Sparkles },
    { href: '/milestones', title: 'Grace Milestones', desc: 'Quiet prayer markers', icon: Sparkles },
    { href: '/classroom', title: 'School Morning Mode', desc: '3-min class offering', icon: Church },
    { href: '/priest-blessings', title: 'Priest Blessings', desc: '30s blessings & stipends', icon: Sparkles },
    { href: '/for-churches/poster', title: 'Parish QR Poster', desc: 'Printable pew standee', icon: QrCode },
    { href: '/charity', title: 'Charity & Guardians', desc: 'Missions & works of mercy', icon: Sparkles },
    { href: '/for-churches/featured', title: 'Featured Parishes', desc: 'Spotlight your church', icon: Church },
];

export function CatholicSanctuaryPathwaysStrip() {
    const [largeText, setLargeText] = useState(false);
    const [featureFlags, setFeatureFlags] = useState<Record<string, boolean>>({});
    const [sectionVisible, setSectionVisible] = useState(true);

    useEffect(() => {
        try {
            const saved = localStorage.getItem('mpt_large_text') === '1';
            setLargeText(saved);
            if (saved) document.documentElement.style.fontSize = '112.5%';
        } catch {}
        fetch('/api/frontend-config')
            .then(r => (r.ok ? r.json() : null))
            .then(data => {
                if (data?.config?.features) setFeatureFlags(data.config.features);
                if (data?.config?.sections?.pathwaysStrip === false) setSectionVisible(false);
            })
            .catch(() => {});
    }, []);

    const toggleSeniorMode = () => {
        const next = !largeText;
        setLargeText(next);
        try {
            localStorage.setItem('mpt_large_text', next ? '1' : '0');
            document.documentElement.style.fontSize = next ? '112.5%' : '';
        } catch {}
    };

    if (!sectionVisible) return null;

    const visiblePathways = PATHWAYS.filter(item => featureFlags[item.href] !== false);

    return (
        <section className="py-10 bg-[#120E0A] px-4 border-t border-gold-500/15">
            <div className="container mx-auto max-w-6xl">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6">
                    <div className="text-center sm:text-left">
                        <span className="text-[11px] uppercase tracking-[0.25em] text-gold-400 font-bold">
                            ✠ Interactive Sanctuary Tools ✠
                        </span>
                        <h3 className="font-display text-2xl font-bold text-[#FAF6EE] mt-1">
                            Deeper Prayer &amp; Family Tools — Free
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={toggleSeniorMode}
                        className={`px-4 py-2 rounded-full border text-xs font-bold transition-all ${
                            largeText
                                ? 'bg-gold-500 text-[#120E0A] border-gold-400'
                                : 'bg-[#18120D] text-gold-200 border-gold-500/30 hover:border-gold-400'
                        }`}
                    >
                        {largeText ? 'Senior Large Text: ON' : 'Senior Large Text: Aa+'}
                    </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {visiblePathways.map(item => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                data-engagement={`Feature: ${item.href}`}
                                data-category="feature"
                                className="p-4 rounded-2xl bg-[#18120D] border border-gold-500/25 hover:border-gold-400 transition-all text-center space-y-1.5"
                            >
                                <Icon className="w-5 h-5 text-gold-300 mx-auto" />
                                <div className="font-display text-sm font-bold text-[#FAF6EE]">{item.title}</div>
                                <div className="text-[11px] text-[#CFC5B4]">{item.desc}</div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
