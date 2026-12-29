import { notFound } from "next/navigation";
import { loadContentEditor } from "../../../../../lib/editorial/workflow";
import Editor from "../JournalEditorClient";
export const metadata = {
	robots: "noindex, nofollow",
	title: "Journal Editor — Editorial Studio",
};
export default async function Page({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	const initial = await loadContentEditor("journal", id);
	if (!initial) notFound();
	if (initial.error)
		return (
			<section className="studio-notice">
				<h1>Saved content needs review</h1>
				<p>{initial.error} No live content was changed.</p>
			</section>
		);
	return <Editor initial={initial} />;
}
