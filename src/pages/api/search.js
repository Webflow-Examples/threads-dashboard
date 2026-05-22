import { getSession } from '../../lib/session.js';
import { keywordSearch } from '../../lib/threads.js';
import { scoreSentiment } from '../../lib/sentiment.js';

export const prerender = false;

export async function GET({ url, cookies }) {
	const session = getSession(cookies);
	if (!session?.accessToken) {
		return new Response(JSON.stringify({ error: 'Not authenticated' }), {
			status: 401,
			headers: { 'Content-Type': 'application/json' },
		});
	}

	const query = (url.searchParams.get('q') || '').trim();
	if (!query) {
		return new Response(JSON.stringify({ error: 'Missing q parameter' }), {
			status: 400,
			headers: { 'Content-Type': 'application/json' },
		});
	}

	const maxPagesRaw = Number(url.searchParams.get('pages') || '3');
	const maxPages = Number.isFinite(maxPagesRaw) ? Math.min(Math.max(maxPagesRaw, 1), 10) : 3;

	let posts;
	try {
		posts = await keywordSearch({ accessToken: session.accessToken, query, maxPages });
	} catch (e) {
		return new Response(JSON.stringify({ error: e.message }), {
			status: 502,
			headers: { 'Content-Type': 'application/json' },
		});
	}

	const scored = posts.map((p) => ({
		id: p.id,
		username: p.username,
		text: p.text || '',
		permalink: p.permalink,
		timestamp: p.timestamp,
		sentiment: scoreSentiment(p.text || ''),
	}));

	const stats = summarize(scored);

	return new Response(JSON.stringify({ query, count: scored.length, stats, posts: scored }), {
		headers: { 'Content-Type': 'application/json' },
	});
}

function summarize(posts) {
	if (!posts.length) {
		return { earliest: null, latest: null, average: 0 };
	}
	let earliest = posts[0];
	let latest = posts[0];
	let sum = 0;
	for (const p of posts) {
		sum += p.sentiment;
		if (new Date(p.timestamp) < new Date(earliest.timestamp)) earliest = p;
		if (new Date(p.timestamp) > new Date(latest.timestamp)) latest = p;
	}
	return {
		earliest: { id: earliest.id, timestamp: earliest.timestamp, permalink: earliest.permalink },
		latest: { id: latest.id, timestamp: latest.timestamp, permalink: latest.permalink },
		average: sum / posts.length,
	};
}
