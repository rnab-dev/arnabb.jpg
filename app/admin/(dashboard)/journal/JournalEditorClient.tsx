"use client";
import EditorialWorkbench, {
	type Props,
} from "../../../../components/admin/EditorialWorkbench";
export default function JournalEditorClient(props: Omit<Props, "kind">) {
	return <EditorialWorkbench kind="journal" {...props} />;
}
