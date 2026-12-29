import type { SeriesBlock } from "./composition";
import type { Photo, StoryBlock } from "../../types";
export function presentBlock(
	block: SeriesBlock,
	photos: (Photo & { _id?: string })[],
): StoryBlock | null {
	const find = (key: string) =>
		photos.find(
			(photo) => photo.id === key || photo._id === key || photo.slug === key,
		);
	if (block.type === "asymmetric-duo" || block.type === "asymmetric-reverse") {
		const dominant = find(block.dominant),
			supporting = find(block.supporting);
		return dominant && supporting
			? { type: block.type, dominant, supporting }
			: null;
	}
	if (block.type === "supporting-sequence") {
		const images = block.images?.map(find) ?? [];
		return images.length && images.every(Boolean)
			? { type: block.type, images }
			: null;
	}
	const image = find(block.image);
	if (!image) return null;
	if (block.type === "image-text" || block.type === "image-text-reverse")
		return { type: block.type, image, text: block.text ?? "" };
	if (block.type === "full-width" || block.type === "centered-portrait")
		return { type: block.type, image };
	return null;
}
