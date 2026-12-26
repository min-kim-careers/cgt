import nodeAdapter from '@sveltejs/adapter-node'
import staticAdapter from '@sveltejs/adapter-static'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

// Cloudflare Pages sets CF_PAGES itself. Docker builds leave it empty.
const isStatic = Boolean(process.env.CF_PAGES)

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://svelte.dev/docs/kit/integrations
	// for more information about preprocessors
	preprocess: vitePreprocess(),
	kit: {
		// strict is off because the unused /api stub can't be part of a static site
		adapter: isStatic ? staticAdapter({ strict: false }) : nodeAdapter(),
		alias: {
			$routes: './src/routes'
			// $components: './src/lib/components',
			// $utils: './src/lib/utils'
		}
	}
}

export default config
