'use client';

import { useEffect, useState } from 'react';
import { CircleDot, Users, Share2, ArrowRight, Sparkles } from 'lucide-react';

export default function RosaryRoomPage() {
    const [roomCode, setRoomCode] = useState('MPT101');
    const [joined, setJoined] = useState(false);
    const [mystery, setMystery] = useState('Joyful Mysteries');
    const [decade, setDecade] = useState(1);
    const [bead, setBead] = useState(1);
    const [participants, setParticipants] = useState(1);

    useEffect(() => {
        if (!joined) return;
        const poll = async () => {
            try {
                const res = await fetch(`/api/rosary/room?code=${encodeURIComponent(roomCode)}`);
                if (res.ok) {
                    const data = await res.json();
                    if (data?.room) {
                        setMystery(data.room.mystery);
                        setDecade(data.room.decade);
                        setBead(data.room.bead);
                        setParticipants(data.room.participants || 1);
                    }
                }
            } catch {}
        };
        poll();
        const id = setInterval(poll, 3000);
        return () => clearInterval(id);
    }, [joined, roomCode]);

    const joinRoom = async () => {
        setJoined(true);
        await fetch('/api/rosary/room', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: roomCode, join: true }),
        }).catch(() => {});
    };

    const advanceBead = async () => {
        const nextBead = bead >= 10 ? 1 : bead + 1;
        const nextDecade = bead >= 10 ? (decade >= 5 ? 1 : decade + 1) : decade;
        setBead(nextBead);
        setDecade(nextDecade);
        await fetch('/api/rosary/room', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: roomCode, mystery, decade: nextDecade, bead: nextBead }),
        }).catch(() => {});
    };

    const shareInvite = async () => {
        const text = `📿 Join our Live Family Rosary Room on MyPrayerTower!\nRoom Code: ${roomCode}\nOpen: https://www.myprayertower.com/rosary/room`;
        if (navigator.share) {
            await navigator.share({ title: 'Live Family Rosary Room', text }).catch(() => {});
        } else {
            await navigator.clipboard.writeText(text).catch(() => {});
        }
    };

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-2xl space-y-6">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Users className="w-3.5 h-3.5" /> Live Synchronized Prayer
                    </span>
                    <h1 className="font-display text-3xl sm:text-4xl font-bold">Family &amp; Parish Rosary Room</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Pray the exact same bead together in real time across any city or country.
                    </p>
                </div>

                {!joined ? (
                    <div className="rounded-3xl bg-[#18120D] border border-gold-500/35 p-6 space-y-4">
                        <label className="block text-xs font-bold uppercase tracking-wider text-gold-300">
                            Enter or Create Room Code
                        </label>
                        <input
                            type="text"
                            value={roomCode}
                            onChange={e => setRoomCode(e.target.value.toUpperCase())}
                            className="w-full px-4 py-3 rounded-xl bg-[#120E0A] border border-gold-500/30 text-lg font-mono font-bold text-white uppercase"
                        />
                        <button
                            type="button"
                            onClick={joinRoom}
                            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-sm flex items-center justify-center gap-2"
                        >
                            <span>Enter Live Rosary Room</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                ) : (
                    <div className="rounded-3xl bg-[#18120D] border-2 border-gold-500/40 p-8 text-center space-y-5 shadow-2xl">
                        <div className="flex items-center justify-between text-xs text-gold-300 font-bold">
                            <span>ROOM: {roomCode}</span>
                            <span>{participants} Faithful Joined</span>
                        </div>
                        <h2 className="font-display text-2xl font-bold">{mystery}</h2>
                        <div className="text-4xl font-mono font-black text-gold-300">
                            Decade {decade} • Bead {bead} / 10
                        </div>
                        <div className="flex justify-center gap-1.5 py-2">
                            {Array.from({ length: 10 }).map((_, idx) => (
                                <span
                                    key={idx}
                                    className={`w-3.5 h-3.5 rounded-full transition-all ${
                                        idx + 1 <= bead ? 'bg-amber-400 scale-110 shadow-[0_0_10px_#fbbf24]' : 'bg-white/15'
                                    }`}
                                />
                            ))}
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                            <button
                                type="button"
                                onClick={advanceBead}
                                data-engagement="Holy Rosary Mystery / Decade"
                                data-category="rosary"
                                className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-sm flex items-center justify-center gap-2"
                            >
                                <CircleDot className="w-4 h-4" />
                                <span>Pray Hail Mary (Next Bead)</span>
                            </button>
                            <button
                                type="button"
                                onClick={shareInvite}
                                data-engagement="Share Prayer / Intention"
                                data-category="social"
                                className="px-5 py-3.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold flex items-center justify-center gap-2"
                            >
                                <Share2 className="w-4 h-4 text-emerald-300" />
                                <span>Invite Family</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
