export interface UploadedAsset {
	public_id: string;
	secure_url: string;
	width: number;
	height: number;
}
/** A persistence retry reuses its asset; uncertain outcomes never destroy storage. */
export async function processDraftUpload(
	existing: UploadedAsset | undefined,
	upload: () => Promise<UploadedAsset>,
	save: (asset: UploadedAsset) => Promise<{ error?: string }>,
	retain: (asset: UploadedAsset) => void,
) {
	const asset = existing ?? (await upload());
	retain(asset);
	const result = await save(asset);
	if (result.error) throw new Error(result.error);
	return asset;
}
