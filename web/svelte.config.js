import nodeAdapter from '@sveltejs/adapter-node'
import staticAdapter from '@sveltejs/adapter-static'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

// Set only by the GitHub Pages workflow, e.g. /cgt. Docker builds leave it empty.
const pagesBase = process.env.PAGES_BASE_PATH ?? ''

// Cloudflare Pages sets CF_PAGES itself and serves the site from the root.
const isStatic = Boolean(pagesBase || process.env.CF_PAGES)

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://svelte.dev/docs/kit/integrations
	// for more information about preprocessors
	preprocess: vitePreprocess(),
	kit: {
		// strict is off because the unused /api stub can't be part of a static site
		adapter: isStatic ? staticAdapter({ strict: false }) : nodeAdapter(),
		paths: { base: pagesBase },
		alias: {
			$routes: './src/routes'
			// $components: './src/lib/components',
			// $utils: './src/lib/utils'
		}
	}
}

export default config
