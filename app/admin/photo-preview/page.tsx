import { connection } from "next/server";
import { loadPhotographPreview } from "../../../lib/publication/previews";
import Navigation from "../../../components/navigation/Navigation";
import PhotoClient from "../../photo/[slug]/PhotoClient";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata = {
	robots: "noindex, nofollow",
	title: "Private photograph preview",
};
export default async function Preview({
	searchParams,
}: {
	searchParams: Promise<{ id?: string }>;
}) {
	const { id } = await searchParams;
	const result = await loadPhotographPreview(id ?? "");
	await connection();
	if (result.error) return <p>{result.error}</p>;
	const photo = result.photo;
	return (
		<>
			<Navigation preview />
			<PhotoClient
				photo={photo}
				adjacent={{ previous: null, next: null }}
				related={[]}
				project={null}
				trail={null}
				returnHref="/archive"
			/>
		</>
	);
}
