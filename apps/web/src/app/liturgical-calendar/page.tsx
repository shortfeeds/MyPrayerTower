'use client';

import { useEffect, useState } from 'react';
import { Calendar, Bell, BellRing, Flame } from 'lucide-react';
import { openOfferingModal } from '@/components/offerings/UniversalOfferingModal';

const FEASTS = [
    { id: 'advent-1', date: 'Nov 29', title: 'First Sunday of Advent', type: 'Liturgical Season', fast: false },
    { id: 'immaculate-conception', date: 'Dec 8', title: 'Immaculate Conception of the Blessed Virgin Mary', type: 'Holy Day of Obligation', fast: false },
    { id: 'guadalupe', date: 'Dec 12', title: 'Our Lady of Guadalupe', type: 'Marian Feast', fast: false },
    { id: 'christmas', date: 'Dec 25', title: 'The Nativity of the Lord (Christmas)', type: 'Holy Day of Obligation', fast: false },
    { id: 'mary-mother', date: 'Jan 1', title: 'Mary, the Holy Mother of God', type: 'Holy Day of Obligation', fast: false },
    { id: 'ash-wednesday', date: 'Feb 17', title: 'Ash Wednesday', type: 'Day of Fasting & Abstinence', fast: true },
    { id: 'st-joseph', date: 'Mar 19', title: 'Solemnity of St. Joseph', type: 'Solemnity', fast: false },
    { id: 'annunciation', date: 'Mar 25', title: 'The Annunciation of the Lord', type: 'Solemnity', fast: false },
];

export default function LiturgicalCalendarPage() {
    const [reminders, setReminders] = useState<string[]>([]);

    useEffect(() => {
        try {
            const raw = JSON.parse(localStorage.getItem('mpt_feast_reminders') || '[]');
            if (Array.isArray(raw)) setReminders(raw);
        } catch {}
    }, []);

    const toggleReminder = (id: string) => {
        const next = reminders.includes(id) ? reminders.filter(x => x !== id) : [...reminders, id];
        setReminders(next);
        try {
            localStorage.setItem('mpt_feast_reminders', JSON.stringify(next));
        } catch {}
    };

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-4xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Calendar className="w-3.5 h-3.5" /> Catholic Liturgical Calendar
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Feast Days &amp; Holy Days</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Set 1-tap feast reminders and light a free vigil candle for upcoming solemnities and fasting days.
                    </p>
                </div>

                <div className="space-y-3">
                    {FEASTS.map(f => {
                        const saved = reminders.includes(f.id);
                        return (
                            <div key={f.id} className="rounded-2xl bg-[#18120D] border border-gold-500/25 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="px-2.5 py-0.5 rounded-full bg-gold-500/15 text-gold-300 text-[11px] font-bold">{f.date}</span>
                                        <span className={`text-[11px] font-semibold ${f.fast ? 'text-rose-300' : 'text-emerald-300'}`}>{f.type}</span>
                                    </div>
                                    <h2 className="font-display text-lg font-bold">{f.title}</h2>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => toggleReminder(f.id)}
                                        className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                                            saved
                                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                                                : 'bg-white/5 border-white/15 text-white/80 hover:border-gold-400'
                                        }`}
                                    >
                                        {saved ? <BellRing className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
                                        <span>{saved ? 'Reminder Saved' : 'Remind Me'}</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => openOfferingModal('candle', { intention: `In honor of ${f.title}` })}
                                        className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-black border border-amber-400/30 text-xs font-bold flex items-center gap-1.5 transition-all"
                                    >
                                        <Flame className="w-3.5 h-3.5" /> Light Feast Candle
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
