/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    typedRoutes: true,
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'xomkey.com', pathname: '/**' },
      { protocol: 'http', hostname: 'xomkey.com', pathname: '/**' },
    ],
  },
}

export default nextConfig
