"use client";
import EditorialWorkbench, {
	type Props,
} from "../../../../components/admin/EditorialWorkbench";
export default function TrailEditorClient(props: Omit<Props, "kind">) {
	return <EditorialWorkbench kind="trails" {...props} />;
}
