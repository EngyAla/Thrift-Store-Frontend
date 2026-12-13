import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
    // Serve the smallest modern format the browser accepts and cache variants for a day.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86_400,
  },
};

export default nextConfig;
