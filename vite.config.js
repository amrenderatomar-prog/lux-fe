import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), tailwindcss()],

    resolve: {
        alias: {
            src: '/src',
        },
    },

    optimizeDeps: {
        force: true,

        esbuildOptions: {
            loader: {
                '.js': 'jsx',
            },
        },
    },

    server: {
        host: '0.0.0.0',

        port: 5173,

        strictPort: true,

        allowedHosts: [
            'localhost',
            'shopandsource.com',
            'lux-fe.antino.ca',
            'www.shopandsource.com',
	    'app.shopandsource.com',
        ],

        hmr: {
            host: 'lux-fe.antino.ca',

            port: 5173,

            protocol: 'wss',
        },

        mimeTypes: {
            'application/json': ['json'],

            'text/javascript': ['js'],

            'image/svg+xml': ['svg'],
        },
    },
});
