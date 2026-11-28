'use client';

import { useEffect, useState } from 'react';
import { School, Play, Pause, RotateCcw } from 'lucide-react';

export default function ClassroomOfferingPage() {
    const [seconds, setSeconds] = useState(180);
    const [running, setRunning] = useState(false);

    useEffect(() => {
        if (!running) return;
        const id = setInterval(() => {
            setSeconds(s => (s > 0 ? s - 1 : 0));
        }, 1000);
        return () => clearInterval(id);
    }, [running]);

    const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
    const ss = String(seconds % 60).padStart(2, '0');

    return (
        <div className="min-h-screen bg-[#080B14] text-[#FAF6EE] py-14 px-4 flex items-center justify-center">
            <div className="container mx-auto max-w-3xl text-center space-y-8">
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/35 text-gold-300 text-xs font-bold uppercase tracking-widest">
                    <School className="w-3.5 h-3.5" /> Catholic School &amp; Youth Mode
                </span>
                <h1 className="font-display text-3xl sm:text-5xl font-bold">3-Minute Morning Offering</h1>

                <div className="rounded-3xl bg-[#131A2E] border-2 border-gold-400/50 p-8 sm:p-12 space-y-6">
                    <div className="text-4xl font-mono font-black text-gold-300">{mm}:{ss}</div>
                    <p className="font-serif text-xl sm:text-2xl leading-relaxed text-[#FAF6EE]">
                        &ldquo;O Jesus, through the Immaculate Heart of Mary, I offer You my prayers, works, joys, and sufferings of this day for all the intentions of Your Sacred Heart, in union with the Holy Sacrifice of the Mass throughout the world. Amen.&rdquo;
                    </p>
                    <p className="text-sm text-[#CFC5B4]">
                        Silent Intention: Take 60 seconds to pray for our teachers, classmates, families, and those who have asked for our prayers.
                    </p>
                    <div className="flex justify-center gap-3">
                        <button
                            type="button"
                            onClick={() => setRunning(r => !r)}
                            className="px-7 py-3 rounded-full bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#090E18] font-extrabold text-sm flex items-center gap-2"
                        >
                            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                            <span>{running ? 'Pause' : 'Start 3-Min Prayer'}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => { setRunning(false); setSeconds(180); }}
                            className="p-3 rounded-full bg-white/10 text-white"
                            aria-label="Reset"
                        >
                            <RotateCcw className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
