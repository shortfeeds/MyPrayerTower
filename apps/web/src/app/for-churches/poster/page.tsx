'use client';

import { useState } from 'react';
import { Printer, QrCode, Church } from 'lucide-react';

export default function ParishPosterPage() {
    const [parishName, setParishName] = useState('St. Mary Catholic Parish');
    const targetUrl = 'https://www.myprayertower.com/readings';
    const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(targetUrl)}`;

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-3xl space-y-8">
                <div className="text-center space-y-3 print:hidden">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Church className="w-3.5 h-3.5" /> For Parishes &amp; Churches
                    </span>
                    <h1 className="font-display text-3xl sm:text-4xl font-bold">Printable Pew &amp; Narthex QR Poster</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Print this poster for church pews or bulletin boards so parishioners can scan for Today&apos;s Mass Readings &amp; Pew Missal.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <input
                            type="text"
                            value={parishName}
                            onChange={e => setParishName(e.target.value)}
                            placeholder="Enter Your Parish Name"
                            className="px-4 py-2.5 rounded-xl bg-[#18120D] border border-gold-500/35 text-sm text-white w-72"
                        />
                        <button
                            type="button"
                            onClick={() => window.print()}
                            data-engagement="Download QR Poster"
                            data-category="download"
                            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-xs flex items-center gap-2"
                        >
                            <Printer className="w-4 h-4" /> Print A4 Poster
                        </button>
                    </div>
                </div>

                {/* Printable Poster Card */}
                <div className="rounded-3xl bg-[#FAF6EE] text-[#120E0A] border-4 border-[#D4AF37] p-10 text-center space-y-5 shadow-2xl">
                    <div className="text-xs font-bold uppercase tracking-[0.25em] text-[#8B6914]">
                        ✠ Welcome to {parishName || 'Our Parish'} ✠
                    </div>
                    <h2 className="font-display text-3xl font-bold">
                        Today&apos;s Mass Readings, Pew Missal &amp; Holy Rosary
                    </h2>
                    <p className="font-serif italic text-base text-[#4A3E2D] max-w-md mx-auto">
                        Scan with your phone camera to follow today&apos;s Liturgy of the Word, pray the Rosary, or light a free sanctuary candle.
                    </p>
                    <div className="inline-block p-4 rounded-2xl bg-white border-2 border-[#D4AF37]/50 shadow-md">
                        <img src={qrSrc} alt="Scan for MyPrayerTower Readings" className="w-56 h-56 mx-auto" />
                    </div>
                    <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#6E5632]">
                        <QrCode className="w-4 h-4" />
                        <span>www.myprayertower.com • Free in 14 Languages</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
