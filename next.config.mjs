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
    ]
  },
}

export default nextConfig
