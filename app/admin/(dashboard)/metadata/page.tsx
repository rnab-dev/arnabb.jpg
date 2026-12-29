import Link from "next/link";
import { metadataReview } from "../../../../lib/publication/metadata";
import "../../../../components/admin/publishing.css";
export const metadata = {
	title: "Metadata Review — Editorial Studio",
	robots: "noindex, nofollow",
};
export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ page?: string }>;
}) {
	const { page } = await searchParams;
	const review = await metadataReview(Number(page ?? 1));
	return (
		<div className="metadata-review">
			<header className="studio-masthead">
				<div>
					<h1 className="studio-masthead-title">Editorial details.</h1>
					<p>
						Review verified content manually. No subjects, dates or places are
						inferred.
					</p>
				</div>
				<Link href="/admin/publishing">Publishing desk ↗</Link>
			</header>
			{!review.available ? (
				<section className="studio-notice">
					<h2>Metadata is unavailable.</h2>
					<p>
						The library could not be reached. No zero-result audit is claimed.
					</p>
				</section>
			) : (
				<>
					<h2>Category spelling / case variants</h2>
					<p>
						Up to 50 groups are listed. Differences are review suggestions, not
						approved corrections.
					</p>
					<ul>
						{review.categories.length ? (
							review.categories.map((group) => (
								<li key={group.key}>{group.variants.join(" · ")}</li>
							))
						) : (
							<li>No case or whitespace variants were found by this check.</li>
						)}
					</ul>
					<h2>Photograph metadata · {review.total} records</h2>
					<p>
						Missing alternative text and optional locations are recommendations.
						Required fields and dimensions can block publication. Publishing
						readiness checks review collection references; the media inspector
						shows actual uses.
					</p>
					<ul>
						{review.rows.map((row) => (
							<li key={row.id}>
								<Link href={`/admin/photos/${row.id}`}>
									<strong>{row.title} ↗</strong>
								</Link>
								{row.issues.length ? (
									<ul>
										{row.issues.map((issue) => (
											<li key={issue}>{issue}</li>
										))}
									</ul>
								) : (
									<p>No issues detected by these metadata checks.</p>
								)}
							</li>
						))}
					</ul>
					<div className="publishing-pagination">
						{review.page > 1 ? (
							<Link href={`/admin/metadata?page=${review.page - 1}`}>
								← Previous
							</Link>
						) : (
							<span />
						)}
						<span>
							Page {review.page} of {review.pages}
						</span>
						{review.page < review.pages && (
							<Link href={`/admin/metadata?page=${review.page + 1}`}>
								Next →
							</Link>
						)}
					</div>
				</>
			)}
		</div>
	);
}
