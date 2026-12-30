const HEADERS = {
	'X-Frame-Options': 'DENY',
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'strict-origin-when-cross-origin'
}

// Cloudflare Pages runs this before every page and file. Cloudflare adds the visitor's country to each request.
// Unknown countries and Tor are refused too.
export const onRequest = async ({ request, next }) => {
	if (request.cf?.country !== 'AU') {
		return new Response('This app is only available in Australia.', {
			status: 403,
			headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
		})
	}
	const found = await next()
	const response = new Response(found.body, found)
	for (const [name, value] of Object.entries(HEADERS)) response.headers.set(name, value)
	return response
}
