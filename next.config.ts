import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Sandbox Windows proyek ini memblokir spawn proses anak, sehingga tahap
  // "Running TypeScript" di next build gagal dengan spawn EPERM. Typecheck
  // tetap wajib dan dijalankan terpisah lewat `npm run typecheck` (tsc --noEmit).
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    // Hindari fork proses anak (diblokir sandbox); pakai worker_threads & 1 worker.
    workerThreads: true,
    cpus: 1,
  },
};

export default nextConfig;
