'use client';

import { useState } from 'react';
import { Search, BookOpen, Sparkles } from 'lucide-react';

interface CccResult {
    id: string;
    citation: string;
    number: number;
    content: string;
}

const QUICK_TOPICS = ['Eucharist', 'Confession', 'Rosary', 'Grace', 'Purgatory', 'Prayer'];

export default function AskCatechismPage() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<CccResult[]>([]);
    const [loading, setLoading] = useState(false);

    const runSearch = async (term: string) => {
        const clean = term.trim();
        if (!clean) return;
        setQuery(clean);
        setLoading(true);
        try {
            const res = await fetch(`/api/catechism/ask?q=${encodeURIComponent(clean)}`);
            const data = await res.json();
            if (Array.isArray(data?.results)) {
                setResults(data.results);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-3xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <BookOpen className="w-3.5 h-3.5" /> Cited Church Teaching
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Ask the Catechism</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Search official Catechism of the Catholic Church (CCC) paragraphs with exact citations.
                    </p>
                </div>

                <form
                    onSubmit={e => { e.preventDefault(); runSearch(query); }}
                    className="flex gap-2"
                >
                    <input
                        type="text"
                        placeholder="Ask a Catholic question or topic (e.g. Eucharist, Confession, Hope)..."
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        className="flex-1 px-4 py-3.5 rounded-2xl bg-[#18120D] border border-gold-500/35 text-sm text-white"
                    />
                    <button
                        type="submit"
                        className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-sm flex items-center gap-2"
                    >
                        <Search className="w-4 h-4" />
                        <span>Search</span>
                    </button>
                </form>

                <div className="flex flex-wrap gap-2 justify-center">
                    {QUICK_TOPICS.map(t => (
                        <button
                            key={t}
                            type="button"
                            onClick={() => runSearch(t)}
                            className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-gold-500/20 border border-gold-500/25 text-xs text-gold-200 font-semibold"
                        >
                            {t}
                        </button>
                    ))}
                </div>

                <div className="space-y-4">
                    {loading && <p className="text-center text-sm text-[#CFC5B4]">Searching Catechism...</p>}
                    {!loading && results.map(r => (
                        <div key={r.id} className="rounded-2xl bg-[#18120D] border border-gold-500/25 p-5 space-y-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-gold-300">
                                <Sparkles className="w-3.5 h-3.5" /> {r.citation}
                            </span>
                            <p className="text-sm text-[#FAF6EE] leading-relaxed">{r.content}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
