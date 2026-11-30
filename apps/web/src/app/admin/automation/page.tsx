'use client';

import { useEffect, useState } from 'react';
import { Activity, Play, Pause, RefreshCw, CheckCircle2 } from 'lucide-react';

interface CronJob {
    id: string;
    name: string;
    schedule: string;
    path: string;
}

export default function AdminAutomationPage() {
    const [jobs, setJobs] = useState<CronJob[]>([]);
    const [runs, setRuns] = useState<Record<string, any>>({});
    const [paused, setPaused] = useState<Record<string, boolean>>({});
    const [runningId, setRunningId] = useState<string | null>(null);

    const load = async () => {
        const res = await fetch('/api/admin/automation').catch(() => null);
        if (res && res.ok) {
            const data = await res.json();
            setJobs(data.jobs || []);
            setRuns(data.runs || {});
            setPaused(data.paused || {});
        }
    };

    useEffect(() => {
        load();
    }, []);

    const togglePause = async (jobId: string) => {
        const res = await fetch('/api/admin/automation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'toggle_pause', jobId }),
        });
        if (res.ok) {
            const data = await res.json();
            setPaused(data.paused || {});
        }
    };

    const runNow = async (jobId: string) => {
        setRunningId(jobId);
        try {
            await fetch('/api/admin/automation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'run_now', jobId }),
            });
            await load();
        } finally {
            setRunningId(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Activity className="w-6 h-6 text-amber-600" />
                        Automation &amp; Cron Monitor
                    </h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Monitor, pause, or manually trigger every automated liturgical, charity, email, and SEO job.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={load}
                    className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 flex items-center gap-1.5"
                >
                    <RefreshCw className="w-3.5 h-3.5" /> Refresh Status
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobs.map(job => {
                    const last = runs[job.id];
                    const isPaused = Boolean(paused[job.id]);
                    return (
                        <div key={job.id} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <div className="text-sm font-bold text-gray-900">{job.name}</div>
                                    <div className="text-xs text-gray-500 mt-0.5">
                                        Schedule: <strong>{job.schedule}</strong> • <code>{job.path}</code>
                                    </div>
                                </div>
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${isPaused ? 'bg-gray-200 text-gray-600' : 'bg-emerald-100 text-emerald-800'}`}>
                                    {isPaused ? 'PAUSED' : 'AUTO'}
                                </span>
                            </div>

                            <div className="text-xs text-gray-600 bg-gray-50 rounded-xl p-3">
                                {last ? (
                                    <div className="flex items-center justify-between">
                                        <span className="flex items-center gap-1.5">
                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                            Last Run: {new Date(last.lastRunAt).toLocaleString()}
                                        </span>
                                        <span className="font-mono font-bold">{last.status} ({last.durationMs}ms)</span>
                                    </div>
                                ) : (
                                    <span>Waiting for first scheduled run (or click Run Now)</span>
                                )}
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                                <button
                                    type="button"
                                    disabled={runningId === job.id}
                                    onClick={() => runNow(job.id)}
                                    className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
                                >
                                    <Play className="w-3.5 h-3.5" /> {runningId === job.id ? 'Running...' : 'Run Now'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => togglePause(job.id)}
                                    className="px-3.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold flex items-center gap-1.5"
                                >
                                    <Pause className="w-3.5 h-3.5" /> {isPaused ? 'Resume Auto' : 'Pause'}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
