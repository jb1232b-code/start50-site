/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  eslint: {
    // Keep production builds unblocked by lint during staged delivery;
    // lint is run separately via `npm run lint`.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
