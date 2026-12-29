import { connection } from "next/server";
import Navigation from "../../../components/navigation/Navigation";
import ProjectDetailClient from "../../work/[slug]/ProjectDetailClient";
import { loadSeriesPreview } from "../../../lib/series/server";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata = {
	robots: "noindex, nofollow",
	title: "Private series preview",
};
export default async function Preview({
	searchParams,
}: {
	searchParams: Promise<{ id?: string; revision?: string }>;
}) {
	const params = await searchParams;
	const result = await loadSeriesPreview(
		params.id ?? "",
		Number(params.revision),
	);
	await connection();
	if (!("project" in result)) return <p>Preview unavailable: {result.error}</p>;
	return (
		<>
			<Navigation preview />
			<ProjectDetailClient
 preview
				project={result.project}
				publishedPhotos={result.photos}
			/>
		</>
	);
}
