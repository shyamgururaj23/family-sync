/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
        serverComponentsExternalPackages: ['@grpc/grpc-js', 'underscore', 'keyv', 'crypto', 'bcrypt', 'sharp', 'mysql2', 'sqlite3', 'pg', 'oracledb', 'tedious', 'pg-hstore', 'firebase-admin', 'undici'],
    },
    webpack: (config) => {
        config.resolve.fallback = {
            ...config.resolve.fallback,
            "undici": false,
            "net": false,
            "tls": false,
            "fs": false,
            "child_process": false,
        };
        return config;
    }
};

module.exports = nextConfig;
