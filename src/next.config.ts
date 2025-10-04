
import type {NextConfig} from 'next';
import webpack from 'webpack';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'busisoft.co.th',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'firebasestudio.googleapis.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/**',
      }
    ],
  },
  webpack(config, { isServer }) {
    config.experiments = { ...config.experiments, asyncWebAssembly: true };
    
    // This is the correct way to polyfill `process` for the browser environment
    // in Webpack 5.
    config.plugins.push(
        new webpack.ProvidePlugin({
            process: 'process/browser',
        })
    );

    // This is also needed to ensure `process/browser` can be resolved.
    config.resolve.fallback = {
        ...config.resolve.fallback,
        process: require.resolve('process/browser'),
    };
    
    return config;
  },
};

export default nextConfig;
