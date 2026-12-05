import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' so the built app also loads from file:// inside the desktop app
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] })
