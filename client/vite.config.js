import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// relative paths, so the build works on any host
export default defineConfig({ plugins: [react()], base: './' });
