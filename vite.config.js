import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/js/app.jsx', 'resources/css/site.css', 'resources/css/ibnay.css', 'resources/css/admin.css', 'resources/js/site.js', 'resources/css/studio.css', 'resources/js/studio.js'],
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
});
