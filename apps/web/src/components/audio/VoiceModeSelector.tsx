'use client';

import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export type VoiceMode = 'male' | 'female' | 'silent';

export function getSavedVoiceMode(): VoiceMode {
    if (typeof window === 'undefined') return 'female';
    const v = localStorage.getItem('mpt_voice_mode');
    if (v === 'male' || v === 'female' || v === 'silent') return v;
    return 'female';
}

export function speakWithVoiceMode(text: string, lang = 'en-US') {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const mode = getSavedVoiceMode();
    if (mode === 'silent') return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = mode === 'male' ? 0.82 : 0.88;
    u.pitch = mode === 'male' ? 0.82 : 1.08;
    window.speechSynthesis.speak(u);
}

export function VoiceModeSelector({ onChange }: { onChange?: (mode: VoiceMode) => void }) {
    const [mode, setMode] = useState<VoiceMode>('female');

    useEffect(() => {
        setMode(getSavedVoiceMode());
    }, []);

    const selectMode = (m: VoiceMode) => {
        setMode(m);
        try {
            localStorage.setItem('mpt_voice_mode', m);
        } catch {}
        if (m === 'silent' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        onChange?.(m);
    };

    const options: { id: VoiceMode; label: string }[] = [
        { id: 'male', label: 'Calm Male' },
        { id: 'female', label: 'Gentle Female' },
        { id: 'silent', label: 'Silent Chime' },
    ];

    return (
        <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-full bg-[#18120D] border border-gold-500/30">
            <span className="px-2 text-[11px] font-bold text-gold-300 flex items-center gap-1">
                {mode === 'silent' ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                Voice:
            </span>
            {options.map(opt => (
                <button
                    key={opt.id}
                    type="button"
                    onClick={() => selectMode(opt.id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                        mode === opt.id
                            ? 'bg-gold-500 text-[#120E0A]'
                            : 'text-[#CFC5B4] hover:text-white'
                    }`}
                >
                    {opt.label}
                </button>
            ))}
        </div>
    );
}
