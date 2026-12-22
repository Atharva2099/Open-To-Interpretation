/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  basePath: process.env.NODE_ENV === 'production' ? '/Open-To-Interpretation' : '',
  assetPrefix: process.env.NODE_ENV === 'production' ? '/Open-To-Interpretation' : '',
  trailingSlash: true,
  // Disable API routes
  rewrites: () => [],
};

module.exports = nextConfig;