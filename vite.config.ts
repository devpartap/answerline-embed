import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import packageJson from './package.json' // Import version

import UnoCSS from 'unocss/vite'
import checker from 'vite-plugin-checker'

export default defineConfig({
      plugins: [
        UnoCSS({
          mode: 'shadow-dom',
        }),
        vue(),
          checker({
              vueTsc: true,
              eslint: {
                  useFlatConfig: true,
                  lintCommand: 'eslint "./src/**/*.{js,ts,vue}"',
              },
          }),
      ],
      build: {
        lib: {
          entry: resolve(__dirname, 'src/widget.ts'),
          name: 'AnswerLineWidget',
          fileName: (format) => `widget.${packageJson.version}.${format}.js`
        },

    rollupOptions: {
      // output: {
      //   // Ensure manualChunks helps separate heavy vendor libs if not lazy loading
      //   manualChunks(id) {
      //     if (id.includes('node_modules')) {
      //       // Bundle Vue and core deps together, split the rest
      //       if (id.includes('vue') || id.includes('@vueuse')) {
      //         return 'vendor-core';
      //       }
      //     }
      //   }
      // }
    },
    // Minify output
    minify: 'terser'
  },
  // Define environment variables for creating the component
  define: {
    'process.env': {}
  },

})


