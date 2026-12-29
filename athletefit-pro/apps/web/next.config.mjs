/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['192.168.100.124', 'localhost', '127.0.0.1'],
  transpilePackages: [
    '@athletefit/database',
    '@athletefit/design-system',
    '@athletefit/sport-configs',
  ],
};

export default nextConfig;
