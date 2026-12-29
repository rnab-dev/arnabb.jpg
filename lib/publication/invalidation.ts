import { revalidatePath as nextRevalidatePath } from "next/cache";
import { afterPublicationCommit } from "./coordination";
export function revalidatePath(path: string, type?: "page" | "layout") {
	afterPublicationCommit(`${path}:${type ?? ""}`, () =>
		nextRevalidatePath(path, type),
	);
}
