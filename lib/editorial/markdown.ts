export function safeHref(href: string) {
	if (
		Array.from(href).some(
			(character) =>
				character.charCodeAt(0) <= 32 ||
				character.charCodeAt(0) === 127 ||
				character === "\\",
		)
	)
		return null;
	if (/^https?:\/\//i.test(href) || /^mailto:/i.test(href)) return href;
	if (
		/^\/(?!\/)/.test(href) &&
		!Array.from(href).some((character) => character.charCodeAt(0) < 32)
	)
		return href;
	return null;
}
