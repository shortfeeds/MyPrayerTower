'use client';

import { useState } from 'react';
import { Sparkles, Share2, RotateCcw, Check } from 'lucide-react';

const QUESTIONS = [
    {
        q: 'What grace are you seeking most right now?',
        options: [
            { label: 'Peace & Healing in Impossible Situations', saint: 'st-jude' },
            { label: 'Wisdom, Study & Finding What Is Lost', saint: 'st-anthony' },
            { label: 'Childlike Trust & Simplicity in Daily Work', saint: 'st-therese' },
            { label: 'Strength for Family, Work & Protection', saint: 'st-joseph' },
        ],
    },
    {
        q: 'How do you prefer to grow closer to God?',
        options: [
            { label: 'Quiet faithfulness and caring for family', saint: 'st-joseph' },
            { label: 'Small acts of love done with great devotion', saint: 'st-therese' },
            { label: 'Persevering prayer & novenas in trials', saint: 'st-jude' },
            { label: 'Preaching, Scripture & serving the poor', saint: 'st-anthony' },
        ],
    },
];

const SAINTS_RESULT: Record<string, { name: string; title: string; quote: string; feast: string }> = {
    'st-jude': {
        name: 'St. Jude Thaddeus',
        title: 'Patron of Hopeless & Urgent Cases',
        quote: 'May the Lord fill your heart with unshakeable courage when every human door seems closed.',
        feast: 'October 28',
    },
    'st-anthony': {
        name: 'St. Anthony of Padua',
        title: 'Doctor of the Church & Finder of Lost Things',
        quote: 'Actions speak louder than words; let your words teach and your actions speak.',
        feast: 'June 13',
    },
    'st-therese': {
        name: 'St. Thérèse of Lisieux',
        title: 'The Little Flower of Jesus',
        quote: 'Miss no single opportunity of making some small sacrifice, here by a smiling look, there by a kindly word.',
        feast: 'October 1',
    },
    'st-joseph': {
        name: 'St. Joseph',
        title: 'Terror of Demons & Patron of Families',
        quote: 'In quiet obedience and faithful work, God entrusts His greatest treasures to your care.',
        feast: 'March 19',
    },
};

export default function PatronSaintQuizPage() {
    const [step, setStep] = useState(0);
    const [scores, setScores] = useState<Record<string, number>>({});
    const [copied, setCopied] = useState(false);

    const pick = (saint: string) => {
        setScores(prev => ({ ...prev, [saint]: (prev[saint] || 0) + 1 }));
        setStep(s => s + 1);
    };

    const finished = step >= QUESTIONS.length;
    const winnerKey = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[0] || 'st-joseph';
    const result = SAINTS_RESULT[winnerKey];

    const shareResult = async () => {
        const text = `🌟 My Patron Saint Match on MyPrayerTower is ${result.name} (${result.title})!\n"${result.quote}"\n\nFind your Patron Saint: https://www.myprayertower.com/patron-saint-quiz`;
        if (navigator.share) {
            await navigator.share({ title: 'My Patron Saint Match', text }).catch(() => {});
            setCopied(true);
            return;
        }
        await navigator.clipboard.writeText(text).catch(() => {});
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-2xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Sparkles className="w-3.5 h-3.5" /> Interactive Discovery
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Who Is Your Patron Saint?</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Discover a heavenly intercessor for your current season of life.
                    </p>
                </div>

                {!finished ? (
                    <div className="rounded-3xl bg-[#18120D] border border-gold-500/35 p-6 sm:p-8 space-y-5">
                        <div className="text-xs font-bold text-gold-300 uppercase tracking-wider">
                            Question {step + 1} of {QUESTIONS.length}
                        </div>
                        <h2 className="font-display text-2xl font-bold">{QUESTIONS[step].q}</h2>
                        <div className="space-y-2.5">
                            {QUESTIONS[step].options.map(opt => (
                                <button
                                    key={opt.label}
                                    type="button"
                                    onClick={() => pick(opt.saint)}
                                    className="w-full text-left p-4 rounded-2xl bg-[#120E0A] hover:bg-gold-500/15 border border-gold-500/25 hover:border-gold-400 text-sm font-semibold transition-all"
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="rounded-3xl bg-gradient-to-br from-[#0A101E] to-[#18120D] border-2 border-gold-400/60 p-8 text-center space-y-4 shadow-2xl">
                        <div className="text-xs font-bold uppercase tracking-widest text-gold-300">
                            Feast Day: {result.feast}
                        </div>
                        <h2 className="font-display text-3xl font-bold text-[#FAF6EE]">{result.name}</h2>
                        <div className="text-sm font-semibold text-gold-300">{result.title}</div>
                        <p className="font-serif italic text-lg text-[#EADFC8] max-w-md mx-auto">
                            &ldquo;{result.quote}&rdquo;
                        </p>
                        <div className="flex flex-wrap justify-center gap-3 pt-4">
                            <button
                                type="button"
                                onClick={shareResult}
                                data-engagement="Share Prayer / Intention"
                                data-category="social"
                                className="px-6 py-3 rounded-full bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-xs flex items-center gap-2"
                            >
                                {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                                <span>{copied ? 'Shared / Copied!' : 'Share My Patron Saint'}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => { setStep(0); setScores({}); }}
                                className="px-5 py-3 rounded-full bg-white/10 border border-white/15 text-xs font-bold flex items-center gap-2"
                            >
                                <RotateCcw className="w-3.5 h-3.5" /> Retake Quiz
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
