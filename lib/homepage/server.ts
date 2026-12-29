import Homepage from "../db/models/Homepage";
import { connectToPublicDatabase } from "../db/mongoose";
import {
	configurationReferences,
	configError,
	type HomepageConfig,
} from "./config";
export async function readPublishedHomepage() {
	try {
		await connectToPublicDatabase();
		const record = await Homepage.findById("homepage").lean();
		if (record?.published && configError(record.published))
			return { available: false, config: null };
		return { available: true, config: record?.published ?? null };
	} catch {
		return { available: false, config: null };
	}
}
export async function homepageDependencyError(config: HomepageConfig) {
 const invalid=configError(config);if(invalid)return invalid;
 const { default: Project } = await import("../db/models/Project");
 const { default: Trail } = await import("../db/models/Trail");
 const { default: Journal } = await import("../db/models/JournalEntry");
 const { default: Photo } = await import("../db/models/Photo");
 const { projects: legacy } = await import("../data/projects");
 const { projectPublicationError, trailPublicationError, journalPublicationError } = await import("../publication/server");
 const { projectPhotoKeys } = await import("../publication/policy");
 const direct=[...new Set([...config.hero,...config.featured,config.closing])];
 const directPhotos=await Photo.find({slug:{$in:direct},status:"PUBLISHED"}).select("slug").lean();
 const missing=direct.find(slug=>!directPhotos.some(photo=>photo.slug===slug));if(missing)return `Photograph ${missing} is missing or unpublished.`;
 // Targeted, sequential lookups avoid unbounded library scans and parallel session operations.
 const series=await Project.find({slug:{$in:config.series}}).lean();
 for(const slug of config.series){const managed=series.find(item=>item.slug===slug);const selected=managed??legacy.find(item=>item.slug===slug);
 if(!selected||(managed&&managed.status!=="PUBLISHED"))return `Series ${slug} is missing or unpublished.`;
 if(projectPhotoKeys(selected).length>1000)return `Series ${slug} exceeds the reference-validation limit.`;
 const error=await projectPublicationError(selected);if(error)return `Series ${slug}: ${error}`;
 }
 const trails=await Trail.find({slug:{$in:config.trails},status:"PUBLISHED"}).lean();
 for(const slug of config.trails){const trail=trails.find(item=>item.slug===slug);if(!trail)return `Trail ${slug} is missing or unpublished.`;
 const ids=[...(trail.photoIds??[]).map(String),...(trail.coverImage?[String(trail.coverImage)]:[]),...(trail.chapters??[]).flatMap(chapter=>chapter.photos.map(photo=>photo.photoId))];
 if(!ids.length){const reverse=await Photo.find({trailId:trail._id,status:"PUBLISHED"}).select("_id").limit(501).lean();ids.push(...reverse.map(photo=>String(photo._id)));}
 if(ids.length>1000)return `Trail ${slug} exceeds the reference-validation limit.`;
 const error=await trailPublicationError(ids);if(error)return `Trail ${slug}: ${error}`;
 }
 const entries=await Journal.find({slug:{$in:config.journal},status:"PUBLISHED"}).lean();
 for(const slug of config.journal){const entry=entries.find(item=>item.slug===slug);if(!entry)return `Journal ${slug} is missing or unpublished.`;
 const error=await journalPublicationError(entry);if(error)return `Journal ${slug}: ${error}`;
 }
 return null;
}
export async function publishedHomepageUses(
	kind: "photo" | "series" | "trails" | "journal",
	slug: string,
) {
	const record = await Homepage.findById("homepage").lean();
	return configurationReferences(record?.published, kind, slug);
}

export async function loadHomepageDraftPreview(revision: string | undefined) {
 const { requireAdmin } = await import("../auth/session");
 const { connectToDatabase } = await import("../db/mongoose");
 await requireAdmin();
 await connectToDatabase();
 const record = await Homepage.findById("homepage").lean();
 if (!record || String(record.revision) !== revision) return { error: "Saved revision changed. Reload the curator and preview again.", config: null };
 const error = await homepageDependencyError(record.draft);
 return { error, config: error ? null : record.draft };
}
