// Tiny cookie-based session. The Threads access token is stored in an
// HTTP-only cookie. Not encrypted — fine for a local dev app, not for prod.

const COOKIE_NAME = 'tsd_session';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export function setSession(cookies, data) {
	const value = Buffer.from(JSON.stringify(data), 'utf8').toString('base64');
	cookies.set(COOKIE_NAME, value, {
		httpOnly: true,
		sameSite: 'lax',
		path: '/',
		maxAge: MAX_AGE,
	});
}

export function getSession(cookies) {
	const c = cookies.get(COOKIE_NAME);
	if (!c?.value) return null;
	try {
		return JSON.parse(Buffer.from(c.value, 'base64').toString('utf8'));
	} catch {
		return null;
	}
}

export function clearSession(cookies) {
	cookies.delete(COOKIE_NAME, { path: '/' });
}
