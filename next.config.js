/** @type {import('next').NextConfig} */
const ffmpegTrace = ['./node_modules/ffmpeg-static/ffmpeg'];

const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@supabase/supabase-js', 'ffmpeg-static'],
    serverActions: {
      bodySizeLimit: '10mb',
    },
    // Next 14.2 still reads this under experimental (top-level is rejected).
    // The ffmpeg binary is a plain file the tracer misses — without this,
    // production renders die with ENOENT.
    outputFileTracingIncludes: {
      '/api/job-reel/render': ffmpegTrace,
      '/api/assembly/stitch': ffmpegTrace,
      '/app/api/job-reel/render': ffmpegTrace,
      '/app/api/assembly/stitch': ffmpegTrace,
    },
  },
};

module.exports = nextConfig;
