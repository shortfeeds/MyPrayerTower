'use client';

import { useState } from 'react';
import { Sparkles, Printer, Share2, Check } from 'lucide-react';

const BLESSINGS = [
    {
        id: 'creche',
        title: 'Christmas Eve Blessing of the Family Nativity Crèche',
        subtitle: 'Prayed together before the manger on Christmas Eve',
        text: 'God of every nation and people, from the very beginning of creation You have made manifest Your love: when our need for a Savior was great, You sent Your Son to be born of the Virgin Mary. Bless this Nativity scene and all who gaze upon it, that our home may be filled with the humility, joy, and peace of Bethlehem. Through Christ our Lord. Amen.',
    },
    {
        id: 'tree',
        title: 'Blessing of the Christmas Tree',
        subtitle: 'Light the tree and pray together as a household',
        text: 'Lord our God, we praise You for the light of creation: the sun, the moon, and the stars of the night. We praise You for the light of Israel: the Law, the prophets, and the wisdom of the Scriptures. We praise You for Jesus Christ, Your Son: He is Emmanuel, God-with-us, the Prince of Peace, who fills us with the wonder of Your love. Bless this tree and let its lights remind us of Christ, the Light of the world. Amen.',
    },
    {
        id: 'epiphany',
        title: 'Epiphany Home Chalk Blessing (20 + C + M + B + 26)',
        subtitle: '12 Days of Christmas & Epiphany Threshold Prayer (Jan 6)',
        text: 'Christus Mansionem Benedicat — May Christ bless this house! Visit, O blessed Lord, this home with the gladness of Your presence. Bless all who live or visit here with the gift of Your love; and grant that we may manifest Your love to each other and to all whose lives we touch. May we grow in grace and in the knowledge and love of You. Amen.',
    },
];

export default function ChristmasBlessingsPage() {
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const sharePrayer = async (id: string, title: string, text: string) => {
        const msg = `✠ ${title} ✠\n\n"${text}"\n\nMyPrayerTower Sanctuary: https://www.myprayertower.com/christmas-blessings`;
        if (navigator.share) {
            await navigator.share({ title, text: msg }).catch(() => {});
        } else {
            await navigator.clipboard.writeText(msg).catch(() => {});
        }
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2500);
    };

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-4xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Sparkles className="w-3.5 h-3.5" /> Christmas Eve &amp; 12 Days of Christmas
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Home Crèche, Tree &amp; Epiphany Blessings</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Free printable and shareable Catholic household prayers for Christmas Eve through Epiphany.
                    </p>
                </div>

                <div className="space-y-5">
                    {BLESSINGS.map(b => (
                        <div key={b.id} className="rounded-3xl bg-[#18120D] border border-gold-500/30 p-6 sm:p-8 space-y-4">
                            <div>
                                <div className="text-xs font-bold text-gold-300 uppercase tracking-wider">{b.subtitle}</div>
                                <h2 className="font-display text-2xl font-bold mt-1">{b.title}</h2>
                            </div>
                            <p className="font-serif italic text-lg text-[#EADFC8] leading-relaxed p-4 rounded-2xl bg-[#120E0A] border border-gold-500/20">
                                &ldquo;{b.text}&rdquo;
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    onClick={() => sharePrayer(b.id, b.title, b.text)}
                                    data-engagement="Share Christmas Home Blessing"
                                    data-category="social"
                                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-xs flex items-center gap-1.5"
                                >
                                    {copiedId === b.id ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                                    <span>{copiedId === b.id ? 'Copied for Family' : 'Share Blessing'}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold flex items-center gap-1.5"
                                >
                                    <Printer className="w-4 h-4 text-gold-300" /> Print Prayer Card
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
