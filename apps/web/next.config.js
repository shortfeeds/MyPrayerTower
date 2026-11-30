const withPWA = require("@ducanh2912/next-pwa").default({
    dest: "public",
    cacheOnFrontEndNav: true,
    aggressiveFrontEndNavCaching: true,
    reloadOnOnline: true,
    swcMinify: true,
    disable: true, // temporarily disabled for debugging hanging build
    workboxOptions: {
        disableDevLogs: true,
        runtimeCaching: [
            {
                urlPattern: /^\/prayers\/.*/,
                handler: 'CacheFirst',
                options: {
                    cacheName: 'prayers-cache',
                    expiration: {
                        maxEntries: 100,
                        maxAgeSeconds: 60 * 60 * 24 * 7, // 1 week
                    },
                },
            },
            {
                urlPattern: /^\/saints\/.*/,
                handler: 'CacheFirst',
                options: {
                    cacheName: 'saints-cache',
                    expiration: {
                        maxEntries: 200,
                        maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
                    },
                },
            },
            {
                urlPattern: /^\/rosary/,
                handler: 'CacheFirst',
                options: {
                    cacheName: 'rosary-cache',
                    expiration: {
                        maxAgeSeconds: 60 * 60 * 24 * 30,
                    },
                },
            },
            {
                urlPattern: /^\/_next\/image\?url=.*/,
                handler: 'CacheFirst',
                options: {
                    cacheName: 'images-cache',
                    expiration: {
                        maxEntries: 100,
                        maxAgeSeconds: 60 * 60 * 24 * 7,
                    },
                },
            },
            // Cache API responses
            {
                urlPattern: /^\/api\/.*/,
                handler: 'NetworkFirst',
                options: {
                    cacheName: 'api-cache',
                    expiration: {
                        maxEntries: 50,
                        maxAgeSeconds: 60 * 5, // 5 minutes
                    },
                    networkTimeoutSeconds: 10,
                },
            },
            // Cache static assets
            {
                urlPattern: /\.(?:js|css|woff2?)$/i,
                handler: 'StaleWhileRevalidate',
                options: {
                    cacheName: 'static-assets',
                    expiration: {
                        maxEntries: 100,
                        maxAgeSeconds: 60 * 60 * 24 * 30,
                    },
                },
            },
        ],
    },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'standalone',
    transpilePackages: ['@mpt/database', 'next-mdx-remote'],
    reactStrictMode: true,
    typescript: {
        ignoreBuildErrors: true,
    },
    eslint: {
        ignoreDuringBuilds: true,
    },
    // Performance optimizations
    compress: true,
    poweredByHeader: false,
    generateEtags: true,

    // Image optimization
    images: {
        unoptimized: true, // Crucial for Hostinger stability
        domains: [
            'myprayertower.com',
            'www.myprayertower.com',
            'upload.wikimedia.org', 
            'gcatholic.org', 
            'localhost', 
            'images.unsplash.com', 
            'htgvilktnadnwlforyjt.supabase.co',
            'i.ytimg.com',
            'img.youtube.com',
            'i9.ytimg.com',
            'youtube.com'
        ],
    },

    // Experimental optimizations
    experimental: {
        optimizePackageImports: [
            'lucide-react',
            '@headlessui/react',
            'framer-motion',
            'date-fns',
            'recharts',
            '@radix-ui/react-dialog',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-toast',
        ],
        serverComponentsExternalPackages: ['@prisma/client', 'bcryptjs'],
        optimizeCss: false,
        scrollRestoration: true,
    },

    // Headers for caching and SEO
    async headers() {
        return [
            {
                source: '/:all*(svg|jpg|jpeg|png|gif|ico|webp|avif)',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'public, max-age=31536000, immutable',
                    },
                ],
            },
            {
                source: '/_next/static/:path*',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'public, max-age=31536000, immutable',
                    },
                ],
            },
            {
                source: '/fonts/:path*',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'public, max-age=31536000, immutable',
                    },
                ],
            },
            {
                source: '/saints/:slug*',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'public, max-age=3600, s-maxage=604800, stale-while-revalidate=86400',
                    },
                ],
            },
            {
                source: '/prayers/:slug*',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'public, max-age=3600, s-maxage=604800, stale-while-revalidate=86400',
                    },
                ],
            },
            {
                source: '/blog/:slug*',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400',
                    },
                ],
            },
            {
                source: '/churches/:id*',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400',
                    },
                ],
            },
            {
                source: '/challenges/:slug*',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400',
                    },
                ],
            },
            // Global security and performance headers
            {
                source: '/(.*)',
                headers: [
                    {
                        key: 'Strict-Transport-Security',
                        value: 'max-age=63072000; includeSubDomains; preload',
                    },
                    {
                        key: 'X-DNS-Prefetch-Control',
                        value: 'on',
                    },
                    {
                        key: 'Content-Security-Policy',
                        value: [
                            "default-src 'self'",
                            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.paypal.com https://*.paypalobjects.com https://*.stripe.com https://*.google.com https://*.googletagmanager.com https://*.googlesyndication.com https://*.google-analytics.com https://*.googleadservices.com https://*.doubleclick.net https://translate.google.com https://translate.googleapis.com https://translate-pa.googleapis.com https://ep2.adtrafficquality.google https://www.clarity.ms",
                            "script-src-elem 'self' 'unsafe-inline' 'unsafe-eval' https://*.paypal.com https://*.paypalobjects.com https://*.stripe.com https://*.google.com https://*.googletagmanager.com https://*.googlesyndication.com https://*.google-analytics.com https://*.googleadservices.com https://*.doubleclick.net https://translate.google.com https://translate.googleapis.com https://translate-pa.googleapis.com https://ep2.adtrafficquality.google https://www.clarity.ms",

                            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://www.gstatic.com",
                            "font-src 'self' https://fonts.gstatic.com",
                            "object-src 'self' data: https:;",
                            "img-src 'self' data: https: blob: https://*.ytimg.com https://*.youtube.com https://i.ytimg.com https://img.youtube.com https://*.paypal.com https://c.clarity.ms https://*.google-analytics.com https://google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
                            "connect-src 'self' https://*.paypal.com https://*.paypalobjects.com https://*.stripe.com https://*.google.com https://*.googletagmanager.com https://*.googleadservices.com https://*.google-analytics.com https://google-analytics.com https://*.analytics.google.com https://analytics.google.com https://*.doubleclick.net https://stats.g.doubleclick.net https://*.googlesyndication.com https://*.gstatic.com https://*.adtrafficquality.google https://*.supabase.co https://*.neon.tech https://bible-api.com https://translate.googleapis.com https://translate.google.com https://www.clarity.ms https://c.clarity.ms",
                            "frame-src 'self' https://*.paypal.com https://*.paypalobjects.com https://*.stripe.com https://*.google.com https://*.youtube.com https://*.vimeo.com https://*.doubleclick.net https://*.googlesyndication.com https://*.adtrafficquality.google",
                        ].join('; '),
                    },
                ],
            },
        ];
    },

    async rewrites() {
        // Use the Supabase URL directly for rewrites (server-side only)
        // Do NOT use NEXT_PUBLIC_API_URL here as it may be set to '/api' which causes double-prefix
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || 'http://localhost:4000';
        return {
            beforeFiles: [],
            afterFiles: [],
            fallback: [
                {
                    source: '/api/v1/:path*',
                    destination: `${supabaseUrl}/api/v1/:path*`,
                },
            ],
        };
    },

    async redirects() {
        return [
            {
                source: '/android',
                destination: 'https://play.google.com/store/apps/details?id=com.myprayertower.myprayertower_app',
                permanent: false,
            },
            {
                source: '/playstore',
                destination: 'https://play.google.com/store/apps/details?id=com.myprayertower.myprayertower_app',
                permanent: false,
            },
            {
                source: '/prayers/rosary',
                destination: '/rosary',
                permanent: true,
            },
            {
                source: '/obituaries',
                destination: '/memorials',
                permanent: true,
            },
            {
                source: '/obituary',
                destination: '/memorials',
                permanent: true,
            },
            {
                source: '/privacy-policy',
                destination: '/privacy',
                permanent: true,
            },
            {
                source: '/terms-of-service',
                destination: '/terms',
                permanent: true,
            },
            {
                source: '/terms-and-conditions',
                destination: '/terms',
                permanent: true,
            },
            {
                source: '/terms-of-use',
                destination: '/terms',
                permanent: true,
            },
            {
                source: '/refund-policy',
                destination: '/refunds',
                permanent: true,
            },
            {
                source: '/cancellation-policy',
                destination: '/refunds',
                permanent: true,
            },
            {
                source: '/cookie-policy',
                destination: '/cookies',
                permanent: true,
            },
            // Legacy WordPress directory / tag / listing redirects (fixes Search Console 404s)
            {
                source: '/listing/:path*',
                destination: '/churches',
                permanent: true,
            },
            {
                source: '/list-tags/:path*',
                destination: '/churches',
                permanent: true,
            },
            {
                source: '/tag/:path*',
                destination: '/prayers',
                permanent: true,
            },
            {
                source: '/category/:path*',
                destination: '/blog',
                permanent: true,
            },
            // Admin panel consolidation redirects
            {
                source: '/admin/revenue',
                destination: '/admin/finance/overview',
                permanent: true,
            },
            {
                source: '/admin/offerings',
                destination: '/admin/finance/overview',
                permanent: true,
            },
            {
                source: '/admin/offerings/candles',
                destination: '/admin/candles',
                permanent: true,
            },
            {
                source: '/admin/offerings/mass-offerings',
                destination: '/admin/mass-offerings',
                permanent: true,
            },
            {
                source: '/admin/offerings/spiritual-bouquets',
                destination: '/admin/bouquets',
                permanent: true,
            },
            {
                source: '/admin/offerings/donations',
                destination: '/admin/donations',
                permanent: true,
            },
            {
                source: '/admin/saints',
                destination: '/admin/cms/saints',
                permanent: true,
            },
            {
                source: '/admin/prayers',
                destination: '/admin/cms/prayers',
                permanent: true,
            },
            {
                source: '/admin/readings',
                destination: '/readings',
                permanent: true,
            },
            {
                // Match all paths EXCEPT those starting with .well-known
                source: '/:path((?!.well-known/).*)',
                has: [
                    {
                        type: 'host',
                        value: 'myprayertower.com', // Only apply to the non-www domain
                    },
                ],
                destination: 'https://www.myprayertower.com/:path*',
                permanent: true,
            },
        ];
    },
};

module.exports = withPWA(nextConfig);
