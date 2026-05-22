// Placeholder sentiment scorer. Returns a value in [-1, 1].
// Swap this out for a real model later — same signature.
export function scoreSentiment(_text) {
	return Math.random() * 2 - 1;
}

// Map a sentiment score to a CSS color. Green for positive, red for negative,
// gray-ish at zero. Uses HSL so the gradient is smooth.
export function sentimentColor(score) {
	const clamped = Math.max(-1, Math.min(1, score));
	// -1 -> red (hue 0), +1 -> green (hue 120)
	const hue = (clamped + 1) * 60;
	const sat = 70;
	const light = 45;
	return `hsl(${hue}, ${sat}%, ${light}%)`;
}
