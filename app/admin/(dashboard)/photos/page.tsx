import { requireAdmin } from "../../../../lib/auth/session";
import MediaBrowser from "../../../../components/admin/MediaBrowser";
export const metadata = {
	title: "Media Library — Editorial Studio",
	robots: "noindex, nofollow",
};
export default async function AdminPhotosPage() {
	await requireAdmin();
	return (
		<div className="editorial-section-view">
			<header className="studio-masthead">
				<div>
					<p className="studio-masthead-eyebrow">The photographic library</p>
					<h1 className="studio-masthead-title">Every frame, within reach.</h1>
					<p className="studio-masthead-subtitle">
						Browse, inspect and organise your photographs.
					</p>
				</div>
			</header>
			<MediaBrowser />
		</div>
	);
}
