import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
	base: './',
	plugins: [
		vue(),
		VitePWA({
			registerType: 'autoUpdate',
			manifest: {
				name: 'MTG Stats',
				short_name: 'MTG Stats',
				display: 'standalone',
				background_color: '#0b0b0d',
				theme_color: '#0b0b0d',
				start_url: './',
				scope: './',
				icons: [
				{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
				{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
				]
			},
			workbox: {
				globPatterns: ['**/*.{js,css,html,png}'],
				runtimeCaching: [
					{
						urlPattern: /^https:\/\/api\.scryfall\.com\/.*/i,
						handler: 'NetworkFirst',
						options: {
							cacheName: 'scryfall-api-cache',
							networkTimeoutSeconds: 10
						}
					}
				]
			}
		})
	],
	css: {
		preprocessorOptions: {
			scss: {
				loadPaths: [fileURLToPath(new URL('./src/shared/styles', import.meta.url))],
				additionalData: (source: string, filename: string) =>
					filename.replace(/\\/g, '/').endsWith('/src/shared/styles/tokens.scss')
						? source
						: `@use "tokens" as *;\n${source}`
			}
		}
	},
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src', import.meta.url))
		}
	}
})
