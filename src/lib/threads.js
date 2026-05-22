// Thin wrapper around the Threads Graph API.
// Docs: https://developers.facebook.com/docs/threads

const AUTH_HOST = 'https://threads.net';
const GRAPH_HOST = 'https://graph.threads.net';

const SCOPES = ['threads_basic', 'threads_keyword_search'].join(',');

export function getAuthorizeUrl({ clientId, redirectUri, state }) {
	const params = new URLSearchParams({
		client_id: clientId,
		redirect_uri: redirectUri,
		scope: SCOPES,
		response_type: 'code',
		state,
	});
	return `${AUTH_HOST}/oauth/authorize?${params.toString()}`;
}

export async function exchangeCodeForToken({ clientId, clientSecret, redirectUri, code }) {
	const body = new URLSearchParams({
		client_id: clientId,
		client_secret: clientSecret,
		grant_type: 'authorization_code',
		redirect_uri: redirectUri,
		code,
	});
	const res = await fetch(`${GRAPH_HOST}/oauth/access_token`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
		body,
	});
	if (!res.ok) throw new Error(`Token exchange failed: ${res.status} ${await res.text()}`);
	return res.json();
}

export async function exchangeForLongLivedToken({ clientSecret, shortLivedToken }) {
	const params = new URLSearchParams({
		grant_type: 'th_exchange_token',
		client_secret: clientSecret,
		access_token: shortLivedToken,
	});
	const res = await fetch(`${GRAPH_HOST}/access_token?${params.toString()}`);
	if (!res.ok) throw new Error(`Long-lived token exchange failed: ${res.status} ${await res.text()}`);
	return res.json();
}

export async function getMe(accessToken) {
	const params = new URLSearchParams({
		fields: 'id,username,name,threads_profile_picture_url',
		access_token: accessToken,
	});
	const res = await fetch(`${GRAPH_HOST}/v1.0/me?${params.toString()}`);
	if (!res.ok) throw new Error(`getMe failed: ${res.status} ${await res.text()}`);
	return res.json();
}

// Keyword search across Threads. Returns a normalized list of posts.
// Will follow paging cursors up to `maxPages` times.
export async function keywordSearch({ accessToken, query, maxPages = 3 }) {
	const fields = [
		'id',
		'media_type',
		'permalink',
		'username',
		'text',
		'timestamp',
	].join(',');

	let url = `${GRAPH_HOST}/v1.0/keyword_search?${new URLSearchParams({
		q: query,
		search_type: 'RECENT',
		fields,
		access_token: accessToken,
	}).toString()}`;

	const all = [];
	for (let page = 0; page < maxPages && url; page++) {
		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`keyword_search failed: ${res.status} ${await res.text()}`);
		}
		const json = await res.json();
		if (Array.isArray(json.data)) all.push(...json.data);
		url = json?.paging?.next || null;
	}
	return all;
}
