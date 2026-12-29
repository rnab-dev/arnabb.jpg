export interface HomepageConfig {
	version: 1;
	hero: string[];
	opening: string;
	featured: string[];
	series: string[];
	trails: string[];
	journal: string[];
	closing: string;
	introduction: string;
	personalNote: string;
	closingText: string;
}
export const DEFAULT_TEXT = {
	introduction:
		"An ongoing visual record of everyday landscapes, architecture and passing details.",
	personalNote:
		"I don't photograph one particular subject. A frame can come from light hitting a wall, a person walking past, the texture of a doorway, a strange coincidence, or an ordinary moment.",
	closingText: "A photograph begins with noticing.",
};
export function configError(value: unknown): string | null {
	if (!value || typeof value !== "object") return "Invalid configuration.";
	const config = value as HomepageConfig;
	if (config.version !== 1) return "Unsupported configuration version.";
	for (const [key, max] of [
		["hero", 3],
		["featured", 3],
		["series", 3],
		["trails", 2],
		["journal", 2],
	] as const) {
		const ids = config[key];
		if (
			!Array.isArray(ids) ||
			ids.length > max ||
			ids.some((id) => typeof id !== "string" || !id || id.length > 120) ||
			new Set(ids).size !== ids.length
		)
			return `Invalid or duplicate ${key} selections.`;
	}
	if (config.hero.length !== 3 || !config.hero.includes(config.opening))
		return "Select three distinct hero photographs and an opening photograph among them.";
	if (
		typeof config.closing !== "string" ||
		!config.closing ||
		config.closing.length > 120
	)
		return "Choose a closing photograph.";
	for (const key of ["introduction", "personalNote", "closingText"] as const)
		if (
			typeof config[key] !== "string" ||
			!config[key].trim() ||
			config[key].length > 3000
		)
			return `Invalid ${key}.`;
	return null;
}
export function orderedHero(config: HomepageConfig) {
	return [
		config.opening,
		...config.hero.filter((slug) => slug !== config.opening),
	];
}
export function configurationReferences(
	config: HomepageConfig | null | undefined,
	kind: "photo" | "series" | "trails" | "journal",
	slug: string,
) {
	if (!config) return false;
	return kind === "photo"
		? [...config.hero, ...config.featured, config.closing].includes(slug)
		: config[kind].includes(slug);
}

export function dependencyError(
	config: HomepageConfig,
	available: Record<"photo" | "series" | "trails" | "journal", Set<string>>,
) {
	for (const slug of [...config.hero, ...config.featured, config.closing])
		if (!available.photo.has(slug))
			return `Photograph ${slug} is missing or unpublished.`;
	for (const key of ["series", "trails", "journal"] as const)
		for (const slug of config[key])
			if (!available[key].has(slug))
				return `${key}: ${slug} is missing or unpublished.`;
	return null;
}
