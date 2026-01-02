import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import packageJson from './package.json' // Import version

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/widget.ts'),
      name: 'MyWidget',
      fileName: (format) => `widget.${packageJson.version}.${format}.js`
    },
    rollupOptions: {
      // Ensure specific dependencies are externalized if necessary
      // For a standalone widget, you usually want to bundle Vue
      // unless you are sure the host has it (unlikely).
      // So keep 'vue' INSIDE the bundle for maximum portability.
    },
    // Minify output
    minify: 'terser'
  },
  // Define environment variables for creating the component
  define: {
    'process.env': {}
  }
})
