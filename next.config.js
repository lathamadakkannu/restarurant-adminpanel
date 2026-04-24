/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    DB_SERVER: process.env.DB_SERVER || 'localhost',
    DB_DATABASE: process.env.DB_DATABASE || 'RestaurantDB',
    DB_USER: process.env.DB_USER || 'sa',
    DB_PASSWORD: process.env.DB_PASSWORD || '',
    DB_PORT: process.env.DB_PORT || '1433',
  },
}

module.exports = nextConfig

