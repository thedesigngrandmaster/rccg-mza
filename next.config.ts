import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // Keep the Postgres driver external to the server bundle (Node runtime).
  serverExternalPackages: ["pg"],
  experimental: {
    // Tree-shake barrel imports so only the icons/animations actually used
    // are bundled (smaller client JS, faster hydration).
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  images: {
    // Any raster imagery added later (e.g. from a CMS) is served as AVIF/WebP
    // and cached at the edge for 30 days.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async redirects() {
    return [
      // Old / guessed URLs → new information architecture
      { source: "/events", destination: "/community/events", permanent: false },
      {
        source: "/announcements",
        destination: "/community/announcements",
        permanent: false,
      },
      { source: "/new-here", destination: "/visit", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        // Placeholder media is content-addressed by name; serve it from cache.
        source: "/media/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
      {
        // Hidden admin + its API: never indexed, never cached by proxies.
        source: "/adb",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/api/adb/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
