import { exchangeCodeForToken, exchangeForLongLivedToken, getMe } from '../../../lib/threads.js';
import { setSession } from '../../../lib/session.js';

export const prerender = false;

export async function GET({ url, cookies, redirect }) {
	const code = url.searchParams.get('code');
	const state = url.searchParams.get('state');
	const error = url.searchParams.get('error');

	if (error) return new Response(`OAuth error: ${error}`, { status: 400 });
	if (!code) return new Response('Missing code', { status: 400 });

	const expectedState = cookies.get('tsd_oauth_state')?.value;
	cookies.delete('tsd_oauth_state', { path: '/' });
	if (!expectedState || expectedState !== state) {
		return new Response('OAuth state mismatch', { status: 400 });
	}

	const clientId = import.meta.env.THREADS_APP_ID;
	const clientSecret = import.meta.env.THREADS_APP_SECRET;
	const redirectUri = import.meta.env.THREADS_REDIRECT_URI;

	try {
		const short = await exchangeCodeForToken({
			clientId,
			clientSecret,
			redirectUri,
			code,
		});
		const long = await exchangeForLongLivedToken({
			clientSecret,
			shortLivedToken: short.access_token,
		});
		const me = await getMe(long.access_token);

		setSession(cookies, {
			accessToken: long.access_token,
			expiresAt: Date.now() + (long.expires_in ?? 0) * 1000,
			user: { id: me.id, username: me.username, name: me.name },
		});
	} catch (e) {
		return new Response(`Auth failed: ${e.message}`, { status: 500 });
	}

	return redirect('/');
}
