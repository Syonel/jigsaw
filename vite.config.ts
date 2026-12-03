import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
	root: 'src',
	build: {
		outDir: '../dist',
		emptyOutDir: true,
		sourcemap: true,
		minify: 'esbuild', // Use esbuild for minification (default)
		assetsDir: 'assets',
		rollupOptions: {
			input: path.resolve(import.meta.dirname, 'src/index.html'),
			output: {
				assetFileNames: 'assets/[name]-[hash][extname]' // Hashing for cache busting
			}
		}
	},
	resolve: {
		alias: {
			'@': path.resolve(import.meta.dirname, 'src'), // Optional alias for cleaner imports
		}
	},
	define: {
		'process.env.NODE_ENV': '"production"' // Inject environment variables
	}
});