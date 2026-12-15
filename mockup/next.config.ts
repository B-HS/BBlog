import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
    reactCompiler: true,
    devIndicators: false,
    turbopack: {
        root: import.meta.dirname,
    },
}

export default nextConfig
