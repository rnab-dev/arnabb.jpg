import { requireAdmin } from "../../../../lib/auth/session";
import PublishingDesk from "../../../../components/admin/PublishingDesk";
export default async function Page() {
	await requireAdmin();
	return <PublishingDesk />;
}
export const metadata = {
	title: "Publishing — Editorial Studio",
	robots: "noindex, nofollow",
};
