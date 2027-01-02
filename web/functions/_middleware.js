const HEADERS = {
	'X-Frame-Options': 'DENY',
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'strict-origin-when-cross-origin'
}

// Cloudflare Pages runs this before every page and file. Cloudflare adds the visitor's country to each request.
// Unknown countries and Tor are refused too. A link with ?key= and the DEMO_PASS secret lets a browser in from anywhere, for a year.
export const onRequest = async ({ request, env, next }) => {
	const pass = env.DEMO_PASS
	if (pass && new URL(request.url).searchParams.get('key') === pass) {
		return new Response(null, {
			status: 302,
			headers: {
				Location: '/',
				'Set-Cookie': `pass=${pass}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`,
				'Cache-Control': 'no-store'
			}
		})
	}
	const cookies = (request.headers.get('Cookie') ?? '').split('; ')
	const mine = pass && cookies.includes(`pass=${pass}`)
	if (request.cf?.country !== 'AU' && !mine) {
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
