/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Tarayıcı yalnızca bu origin ile konuşur; oturum cookie'si böylece birinci taraf kalır.
  async rewrites() {
    const apiUrl = process.env.API_URL ?? "http://localhost:4000";
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
};

export default nextConfig;
