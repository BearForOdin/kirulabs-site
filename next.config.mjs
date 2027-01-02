/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  serverExternalPackages: ['msedge-tts'],
  compiler: {
    styledComponents: true,
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  images: {
    unoptimized: true,
  },
  // The home page is built with Blood (see blood/README.md) into public/b.
  async rewrites() {
    return {
      beforeFiles: [{ source: '/', destination: '/b/index.html' }],
    }
  },
  async headers() {
    return [
      {
        source: '/b/assets/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        // Self-hosted fonts never change in place, so phones keep them after the first visit.
        source: '/fonts/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        // Team photos can change, so browsers keep them a day, then check again in the background.
        source: '/team/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
    ]
  },
}

export default nextConfig
