import { connection } from "next/server";
import Homepage from "../components/home/Homepage";
import EditorialUnavailable from "../components/editorial/EditorialUnavailable";
import { readPublishedHomepage } from "../lib/homepage/server";
export const metadata = {
	title: "Trails of Light — An independent photographic archive",
	description: "Photographs of places, people, light and ordinary moments.",
};
export default async function Home() {
  await connection();
	const result = await readPublishedHomepage();
	if (!result.available)
		return <EditorialUnavailable label="Home" backHref="/archive" />;
	return <Homepage configuration={result.config} />;
}
