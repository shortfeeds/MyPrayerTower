'use client';

import { useState } from 'react';
import { Church, Languages, Volume2 } from 'lucide-react';
import { VoiceModeSelector } from '@/components/audio/VoiceModeSelector';

const MASS_PARTS = [
    {
        part: 'Sign of the Cross & Greeting',
        en: 'Priest: The Lord be with you.\nPeople: And with your spirit.',
        la: 'Sacerdos: Dominus vobiscum.\nPopulus: Et cum spiritu tuo.',
    },
    {
        part: 'Confiteor (Penitential Act)',
        en: 'I confess to almighty God and to you, my brothers and sisters, that I have greatly sinned, in my thoughts and in my words, in what I have done and in what I have failed to do, through my fault, through my fault, through my most grievous fault...',
        la: 'Confiteor Deo omnipotenti et vobis, fratres, quia peccavi nimis cogitatione, verbo, opere et omissione: mea culpa, mea culpa, mea maxima culpa...',
    },
    {
        part: 'Kyrie Eleison',
        en: 'Lord, have mercy. Christ, have mercy. Lord, have mercy.',
        la: 'Kyrie, eleison. Christe, eleison. Kyrie, eleison.',
    },
    {
        part: 'Gloria in Excelsis Deo',
        en: 'Glory to God in the highest, and on earth peace to people of good will. We praise you, we bless you, we adore you, we glorify you...',
        la: 'Gloria in excelsis Deo et in terra pax hominibus bonae voluntatis. Laudamus te, benedicimus te, adoramus te, glorificamus te...',
    },
    {
        part: 'Sanctus (Holy, Holy, Holy)',
        en: 'Holy, Holy, Holy Lord God of hosts. Heaven and earth are full of your glory. Hosanna in the highest.',
        la: 'Sanctus, Sanctus, Sanctus Dominus Deus Sabaoth. Pleni sunt caeli et terra gloria tua. Hosanna in excelsis.',
    },
    {
        part: 'Agnus Dei (Lamb of God)',
        en: 'Lamb of God, you take away the sins of the world, have mercy on us. Grant us peace.',
        la: 'Agnus Dei, qui tollis peccata mundi, miserere nobis. Dona nobis pacem.',
    },
    {
        part: 'Before Holy Communion',
        en: 'Lord, I am not worthy that you should enter under my roof, but only say the word and my soul shall be healed.',
        la: 'Domine, non sum dignus ut intres sub tectum meum, sed tantum dic verbo, et sanabitur anima mea.',
    },
];

export default function PewMissalPage() {
    const [showLatin, setShowLatin] = useState(true);
    const [largePrint, setLargePrint] = useState(false);

    const speakLatin = (text: string) => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'it-IT'; // Closest Ecclesiastical Latin pronunciation cadence
        u.rate = 0.85;
        window.speechSynthesis.speak(u);
    };

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-4xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Church className="w-3.5 h-3.5" /> Follow Along in the Pew
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Order of the Holy Mass</h1>
                    <p className="font-serif italic text-[#CFC5B4]">Side-by-side English &amp; Latin Roman Missal responses.</p>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => setShowLatin(v => !v)}
                            className="px-4 py-2 rounded-full bg-white/10 border border-gold-500/30 text-xs font-bold flex items-center gap-2"
                        >
                            <Languages className="w-4 h-4 text-gold-300" />
                            <span>{showLatin ? 'Showing English + Latin' : 'English Only'}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setLargePrint(v => !v)}
                            className={`px-4 py-2 rounded-full border text-xs font-bold ${
                                largePrint ? 'bg-gold-500 text-[#120E0A] border-gold-400' : 'bg-white/10 text-white border-white/15'
                            }`}
                        >
                            {largePrint ? 'Large Print: ON' : 'Large Print: Aa'}
                        </button>
                        <VoiceModeSelector />
                    </div>
                </div>

                <div className="space-y-4">
                    {MASS_PARTS.map(item => (
                        <div key={item.part} className="rounded-2xl bg-[#18120D] border border-gold-500/25 p-6 space-y-3">
                            <h2 className="font-display text-lg font-bold text-gold-300">{item.part}</h2>
                            <div className={`grid gap-4 ${showLatin ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
                                <p className={`whitespace-pre-line leading-relaxed text-[#FAF6EE] ${largePrint ? 'text-lg' : 'text-sm'}`}>
                                    {item.en}
                                </p>
                                {showLatin && (
                                    <div className="border-t md:border-t-0 md:border-l border-gold-500/20 pt-3 md:pt-0 md:pl-4 space-y-2">
                                        <p className={`whitespace-pre-line font-serif italic leading-relaxed text-[#CFC5B4] ${largePrint ? 'text-lg' : 'text-sm'}`}>
                                            {item.la}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => speakLatin(item.la)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/15 hover:bg-gold-500/25 text-gold-300 text-[11px] font-bold"
                                        >
                                            <Volume2 className="w-3.5 h-3.5" /> Hear Latin
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
