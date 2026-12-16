import type { NextConfig } from 'next'
import { API_URL } from './lib/api/api-url'
import { REMOTE_IMAGE_HOSTS } from './lib/image/remote-image-hosts'

const IMAGE_DEV_ORIGIN = process.env.VERCEL === '1' ? undefined : process.env.IMAGE_DEV_ORIGIN

const createDevImagePattern = (origin: string) => {
    const url = new URL(origin)
    return {
        protocol: url.protocol === 'https:' ? ('https' as const) : ('http' as const),
        hostname: url.hostname,
        port: url.port,
        pathname: '/**',
        search: '',
    }
}

const nextConfig: NextConfig = {
    reactCompiler: true,
    output: 'standalone',
    htmlLimitedBots: /.*/,
    outputFileTracingIncludes: {
        '/og/**': ['./assets/og/**', './node_modules/pretendard/dist/web/static/woff/Pretendard-SemiBold.woff'],
    },
    experimental: {
        serverActions: {
            bodySizeLimit: '2mb',
        },
    },
    images: {
        remotePatterns: [
            ...REMOTE_IMAGE_HOSTS.map((hostname) => ({
                protocol: 'https' as const,
                hostname,
                pathname: '/**',
                search: '',
            })),
            ...(IMAGE_DEV_ORIGIN ? [createDevImagePattern(IMAGE_DEV_ORIGIN)] : []),
        ],
        deviceSizes: [640, 750, 828, 960, 1080, 1200, 1440, 1600, 1920, 2048, 2560, 3840],
        imageSizes: [32, 48, 64, 96, 128, 192, 256, 384],
        qualities: [75],
        formats: ['image/webp'],
        minimumCacheTTL: 2678400,
        dangerouslyAllowLocalIP: Boolean(IMAGE_DEV_ORIGIN),
    },
    async rewrites() {
        return [
            {
                source: '/api/auth/:path*',
                destination: `${API_URL}/api/auth/:path*`,
            },
            {
                source: '/article/:id(\\d+).md',
                destination: '/md/article/:id',
            },
        ]
    },
}

export default nextConfig
