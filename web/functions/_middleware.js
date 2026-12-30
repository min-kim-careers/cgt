const HEADERS = {
	'X-Frame-Options': 'DENY',
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'strict-origin-when-cross-origin'
}

// Cloudflare Pages runs this before every page and file. Cloudflare adds the visitor's country and address to each request.
// Unknown countries and Tor are refused too. ALLOWED_IP is a secret in the Pages settings: one address that gets in from anywhere.
export const onRequest = async ({ request, env, next }) => {
	const allowed =
		request.cf?.country === 'AU' ||
		(env.ALLOWED_IP && request.headers.get('CF-Connecting-IP') === env.ALLOWED_IP)
	if (!allowed) {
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
