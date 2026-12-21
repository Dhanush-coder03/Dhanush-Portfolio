import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base '/' (absolute asset paths) is required now that the site has client-side
// routes (/admin/...): relative paths would break when a nested URL is reloaded.
// Hosting under a sub-folder? Build with VITE_BASE=/sub-folder/ .
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || '/',
  server: { port: 5173 },
});
