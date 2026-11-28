'use client';

import { useEffect, useRef, useState } from 'react';
import { Moon, Volume2, VolumeX, Clock, Sparkles } from 'lucide-react';
import { getSavedVoiceMode, speakWithVoiceMode, VoiceModeSelector } from '@/components/audio/VoiceModeSelector';

const SLEEP_STORIES = [
    {
        id: 'psalm-91',
        title: 'Psalm 91 — Under the Shelter of the Most High',
        duration: '5 min calm reading',
        text: 'He who dwells in the shelter of the Most High will rest in the shadow of the Almighty. I will say of the Lord, He is my refuge and my fortress, my God, in whom I trust. He will cover you with His feathers, and under His wings you will find refuge.',
    },
    {
        id: 'compline',
        title: 'Night Prayer (Compline) — In Peace I Will Lie Down',
        duration: '4 min evening office',
        text: 'Protect us, Lord, as we stay awake; watch over us as we sleep, that awake, we may keep watch with Christ, and asleep, rest in His peace. Into Your hands, Lord, I commend my spirit.',
    },
    {
        id: 'storm-calmed',
        title: 'Jesus Calms the Sea of Galilee (Mark 4:35–41)',
        duration: '6 min Gospel sleep meditation',
        text: 'Peace, be still. The wind ceased and there was a great calm. Rest tonight knowing that the Lord of heaven and earth watches gently over your home and your family.',
    },
];

export default function NightPrayerPage() {
    const [activeId, setActiveId] = useState(SLEEP_STORIES[0].id);
    const [isPlaying, setIsPlaying] = useState(false);
    const [sleepMins, setSleepMins] = useState<number | null>(30);
    const timerRef = useRef<any>(null);

    const active = SLEEP_STORIES.find(s => s.id === activeId) || SLEEP_STORIES[0];

    useEffect(() => {
        return () => {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const togglePlay = () => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        if (isPlaying) {
            window.speechSynthesis.cancel();
            setIsPlaying(false);
            return;
        }
        if (getSavedVoiceMode() === 'silent') return;
        speakWithVoiceMode(`${active.title}. ${active.text}`);
        setIsPlaying(true);

        if (sleepMins) {
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => {
                window.speechSynthesis.cancel();
                setIsPlaying(false);
            }, sleepMins * 60 * 1000);
        }
    };

    return (
        <div className="min-h-screen bg-[#090E18] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-3xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Moon className="w-3.5 h-3.5" /> Night Prayer &amp; Sleep Scripture
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Rest in His Peace Tonight</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Compline prayers and calming Bible sleep readings with automatic sleep timer.
                    </p>
                    <div className="pt-2">
                        <VoiceModeSelector />
                    </div>
                </div>

                <div className="space-y-3">
                    {SLEEP_STORIES.map(story => (
                        <button
                            key={story.id}
                            type="button"
                            onClick={() => {
                                setActiveId(story.id);
                                if (isPlaying && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                                    window.speechSynthesis.cancel();
                                    setIsPlaying(false);
                                }
                            }}
                            className={`w-full text-left p-5 rounded-2xl border transition-all ${
                                story.id === activeId
                                    ? 'bg-[#131B2E] border-gold-400 shadow-xl'
                                    : 'bg-[#0F1626] border-white/10 hover:border-gold-500/40'
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <h2 className="font-display text-lg font-bold text-[#FAF6EE]">{story.title}</h2>
                                <span className="text-[11px] text-gold-300 font-semibold">{story.duration}</span>
                            </div>
                            <p className="font-serif italic text-sm text-[#CFC5B4] mt-2 leading-relaxed">{story.text}</p>
                        </button>
                    ))}
                </div>

                <div className="rounded-3xl bg-[#131B2E] border border-gold-500/35 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gold-300" />
                        <span className="text-xs font-semibold text-[#CFC5B4]">Sleep Timer:</span>
                        {[15, 30, 45].map(m => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => setSleepMins(sleepMins === m ? null : m)}
                                className={`px-3 py-1 rounded-lg text-xs font-bold ${
                                    sleepMins === m ? 'bg-gold-500 text-[#090E18]' : 'bg-white/10 text-white'
                                }`}
                            >
                                {m}m
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={togglePlay}
                        data-engagement="Night Prayer Audio"
                        data-category="audio"
                        className="px-6 py-3 rounded-full bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#090E18] font-extrabold text-xs flex items-center gap-2"
                    >
                        {isPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        <span>{isPlaying ? 'Stop Night Audio' : 'Listen & Rest'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
