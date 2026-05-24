import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicon.ico', 'apple-touch-icon.svg'],
      manifest: {
        name: 'India Economic Analytics Platform',
        short_name: 'India Analytics',
        description: 'Comprehensive platform for monitoring, analyzing, and visualizing India\'s macroeconomic and sectoral performance indicators',
        theme_color: '#0a0a0f',
        background_color: '#0a0a0f',
        display: 'standalone',
        orientation: 'any',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/pwa-192x192.svg',
            sizes: '192x192',
            type: 'image/svg+xml'
          },
          {
            src: '/pwa-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml'
          },
          {
            src: '/pwa-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: /https:\/\/api\.worldbank\.org\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'world-bank-api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24
              },
              cacheableResponse: {
                statuses: [0, 200]
              },
              networkTimeoutSeconds: 10,
              backgroundSync: {
                name: 'world-bank-queue',
                options: {
                  maxRetentionTime: 24 * 60
                }
              }
            }
          },
          {
            urlPattern: /https:\/\/cdn\.jsdelivr\.net\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'cdn-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 30
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'image-cache',
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 60 * 60 * 24 * 30
              }
            }
          },
          {
            urlPattern: /\.(?:js|css)$/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'static-assets',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 7
              }
            }
          },
           {
             urlPattern: /.*/,
             handler: 'NetworkFirst',
             options: {
               cacheName: 'offline-fallback',
               expiration: {
                 maxEntries: 50,
                 maxAgeSeconds: 60 * 60
               },
               networkTimeoutSeconds: 3,
               backgroundSync: {
                 name: 'offline-queue',
                 options: {
                   maxRetentionTime: 24 * 60
                 }
               }
             }
           }
        ]
      },
      devOptions: {
        enabled: false,
        type: 'module'
      }
    })
  ],
   build: {
     outDir: 'dist',
     assetsDir: 'assets',
     rollupOptions: {
       output: {
         manualChunks: (id) => {
           if (id.includes('node_modules')) {
             if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) {
               return 'vendor';
             }
             if (id.includes('echarts') || id.includes('d3') || id.includes('recharts')) {
               return 'charts';
             }
             if (id.includes('mathjs') || id.includes('regression') || id.includes('simple-statistics')) {
               return 'analytics';
             }
             if (id.includes('framer-motion') || id.includes('gsap') || id.includes('lucide-react')) {
               return 'ui';
             }
             if (id.includes('date-fns') || id.includes('axios') || id.includes('@tanstack/react-query')) {
               return 'utils';
             }
           }
         },
       },
     },
   },
  target: 'esnext',
  minify: 'terser',
  terserOptions: {
    compress: {
      drop_console: true,
      drop_debugger: true,
    },
  },
  chunkSizeWarningLimit: 600,
  sourcemap: true,
  server: {
    port: 5173,
    host: true,
    open: true,
    hmr: true,
    proxy: {
      // Proxy IMF API calls
      '/api/imf': {
        target: 'https://www.imf.org',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/imf/, '/external/datamapper/api/v1'),
      },
      // Proxy World Bank API calls
      '/api/worldbank': {
        target: 'https://api.worldbank.org',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/worldbank/, '/v2'),
      },
    }
  },
  preview: {
    port: 4173,
    open: true,
    historyApiFallback: true
  },
  resolve: {
    alias: {
      '@': '/src',
    }
  },
  define: {
    __APP_ENV__: JSON.stringify(process.env.APP_ENV)
  }
})