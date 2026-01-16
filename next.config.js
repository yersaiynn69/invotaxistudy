/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
  env: {
    NEXT_PUBLIC_VIDEO_URL: process.env.VIDEO_URL,
  },
}

module.exports = nextConfig
