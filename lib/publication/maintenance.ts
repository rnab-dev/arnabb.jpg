/** Historical direct-write scripts must be reviewed before they can bypass Studio revisions. */
export function refuseLegacyPublishing(): void {
	throw new Error(
		"Direct legacy publishing/migration is disabled. Use the Editorial Studio, or obtain approval for a reviewed migration that participates in publication coordination. No database or asset operation was started.",
	);
}
