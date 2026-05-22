import { clearSession } from '../../../lib/session.js';

export const prerender = false;

export async function POST({ cookies, redirect }) {
	clearSession(cookies);
	return redirect('/');
}

export const GET = POST;
