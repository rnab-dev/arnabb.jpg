import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { requireAdmin } from "../../../../../lib/auth/session";
import { connectToDatabase } from "../../../../../lib/db/mongoose";
import Project from "../../../../../lib/db/models/Project";
import { draftFromRecord, seriesError } from "../../../../../lib/series/composition";
import { resolveSeriesPhotos } from "../../../../../lib/series/server";
import ProjectEditorClient from "../ProjectEditorClient";
export default async function EditProject({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	await requireAdmin();
	const { id } = await params;
	if (!mongoose.isValidObjectId(id)) notFound();
	await connectToDatabase();
	const record = await Project.findById(id).lean();
	if (!record) notFound();
	const draft = record.editorialDraft ?? draftFromRecord(record);
	if (seriesError(draft)) return <section className="studio-notice"><h1>This saved composition needs review</h1><p>Its existing fields or story blocks do not match the supported schema. The live exhibition has not been changed.</p></section>;
	const { photos } = await resolveSeriesPhotos(draft);
	return (
		<ProjectEditorClient
			initialId={id}
			initialDraft={JSON.parse(JSON.stringify(draft))}
			initialRevision={record.revision ?? 0}
			initialStatus={record.status}
			initialPhotos={photos}
		/>
	);
}
