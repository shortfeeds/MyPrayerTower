'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

declare global {
    interface Window {
        gtag?: (...args: any[]) => void;
        dataLayer?: any[];
    }
}

/**
 * Identify AI Engine referrers to provide crystal clear visibility in GA4
 */
function identifyAiReferrer(referrer: string): string | null {
    if (!referrer) return null;
    const lower = referrer.toLowerCase();
    if (lower.includes('chatgpt.com') || lower.includes('chat.openai.com')) return 'ChatGPT';
    if (lower.includes('claude.ai') || lower.includes('anthropic.com')) return 'Claude';
    if (lower.includes('perplexity.ai')) return 'Perplexity';
    if (lower.includes('gemini.google.com') || lower.includes('bard.google.com')) return 'Gemini';
    if (lower.includes('deepseek.com')) return 'DeepSeek';
    if (lower.includes('copilot.microsoft.com') || lower.includes('bing.com/chat')) return 'Copilot';
    if (lower.includes('meta.ai')) return 'Meta AI';
    if (lower.includes('you.com')) return 'You.com';
    return null;
}

export function GoogleAnalyticsTracker() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const previousPathRef = useRef<string | null>(null);
    const initialReferrerRef = useRef<string>('');

    useEffect(() => {
        if (typeof document !== 'undefined') {
            initialReferrerRef.current = document.referrer;
        }
    }, []);

    useEffect(() => {
        if (!pathname || typeof window === 'undefined') return;

        const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : '');
        const currentTitle = document.title || 'MyPrayerTower - Catholic Sanctuary';
        
        // Only pass page_referrer when an actual external referrer or previous SPA route exists
        const rawReferrer = previousPathRef.current
            ? `${window.location.origin}${previousPathRef.current}`
            : (initialReferrerRef.current || document.referrer || '');
        const referrer = rawReferrer && rawReferrer !== '(direct)' ? rawReferrer : undefined;

        // Determine platform: TWA app vs PWA vs browser web
        const isTwa = typeof window !== 'undefined' && (document.referrer.includes('android-app://') || window.location.search.includes('source=twa'));
        const isPwa = typeof window !== 'undefined' && (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone);
        const platformType = isTwa ? 'android_twa' : isPwa ? 'standalone_pwa' : 'web_browser';

        const gaId = (process.env.NEXT_PUBLIC_GA_ID || 'G-XHPBKVZBZH').trim();

        // Ensure gtag queue is always available
        window.dataLayer = window.dataLayer || [];
        if (!window.gtag) {
            window.gtag = function () {
                window.dataLayer?.push(arguments);
            };
        }

        // Set GA4 User Properties for Realtime & Audience segmentation
        window.gtag('set', 'user_properties', {
            platform_type: platformType,
            app_mode: isTwa || isPwa ? 'app' : 'web',
        });

        // Initial page_view is sent natively by gtag('config', gaId) in layout.tsx with full source/UTM attribution.
        // Send page_view here only on subsequent SPA route transitions.
        if (previousPathRef.current) {
            const pageViewPayload: Record<string, any> = {
                page_location: window.location.href,
                page_path: url,
                page_title: currentTitle,
                platform_type: platformType,
                app_mode: isTwa || isPwa ? 'app' : 'web',
                send_to: gaId,
            };
            if (referrer) {
                pageViewPayload.page_referrer = referrer;
            }
            window.gtag('event', 'page_view', pageViewPayload);
        }

        // Fire explicit view_search_results on /search?q=...
        const searchQuery = searchParams?.get('q')?.trim();
        if (pathname === '/search' && searchQuery) {
            window.gtag('event', 'view_search_results', {
                search_term: searchQuery,
                send_to: gaId,
            });
        }

        // Check if user arrived from an AI engine
        const aiEngine = referrer ? identifyAiReferrer(referrer) : null;
        if (aiEngine) {
            window.gtag('event', 'ai_search_visit', {
                ai_engine: aiEngine,
                landing_page: url,
                referrer_url: referrer,
                send_to: gaId,
            });
        }

        previousPathRef.current = url;
    }, [pathname, searchParams]);

    return null;
}
