import { getAuthorizeUrl } from '../../../lib/threads.js';

export const prerender = false;

export async function GET({ redirect, cookies }) {
	const clientId = import.meta.env.THREADS_APP_ID;
	const redirectUri = import.meta.env.THREADS_REDIRECT_URI;
	if (!clientId || !redirectUri) {
		return new Response('Missing THREADS_APP_ID or THREADS_REDIRECT_URI in .env', { status: 500 });
	}

	const state = crypto.randomUUID();
	cookies.set('tsd_oauth_state', state, {
		httpOnly: true,
		sameSite: 'lax',
		path: '/',
		maxAge: 60 * 10,
	});

	return redirect(getAuthorizeUrl({ clientId, redirectUri, state }));
}
