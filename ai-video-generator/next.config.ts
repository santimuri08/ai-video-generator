import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "replicate.delivery" },
      { protocol: "https", hostname: "*.replicate.delivery" },
      { protocol: "https", hostname: "*.cloudinary.com" },
      { protocol: "https", hostname: "*.sunoapi.org" },
      { protocol: "https", hostname: "*.suno.ai" },
      { protocol: "https", hostname: "*.erweima.ai" },
    ],
  },
  // Mark fluent-ffmpeg as external so Turbopack doesn't try to bundle it
  serverExternalPackages: ["fluent-ffmpeg"],
};

export default nextConfig;
