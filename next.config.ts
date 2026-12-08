import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return [{ source: "/dinesh%20resume.pdf", destination: "/resume.pdf", permanent: true }];
  },
};

export default nextConfig;
