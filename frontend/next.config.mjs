/** @type {import('next').NextConfig} */
const backendOrigin = (process.env.API_PROXY_TARGET ?? "http://127.0.0.1:8080").replace(
  /\/$/,
  ""
);

const nextConfig = {
  /** Évite des crashes dev `removeChild` (double montage Strict Mode + reconciliation Next). */
  reactStrictMode: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
