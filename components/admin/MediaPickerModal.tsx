"use client";
import { useEffect, useRef } from "react";
import MediaBrowser, { type LibraryPhoto } from "./MediaBrowser";
export type MediaPickerPhoto = LibraryPhoto;
interface Props {
	isOpen: boolean;
	onClose: () => void;
	onSelect: (photos: MediaPickerPhoto[]) => void;
	multiple?: boolean;
	initialSelectedIds?: string[];
	title?: string;
	confirmLabel?: string;
	publishedOnly?: boolean;
}
export default function MediaPickerModal({
	isOpen,
	onClose,
	onSelect,
	multiple = false,
	initialSelectedIds = [],
	title = "Select photographs",
	publishedOnly = false,
}: Props) {
	const dialog = useRef<HTMLDialogElement>(null);
	useEffect(() => {
		if (isOpen) dialog.current?.showModal();
		else dialog.current?.close();
	}, [isOpen]);
	return (
		<dialog
			ref={dialog}
			className="media-picker-native"
			aria-label={title}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
		>
			<header>
				<h2>{title}</h2>
				<button type="button" onClick={onClose}>
					Close ×
				</button>
			</header>
			{isOpen && (
				<MediaBrowser
					multiple={multiple}
					initialSelectedIds={initialSelectedIds}
					publishedOnly={publishedOnly}
					onSelect={(photos) => {
						onSelect(photos);
						onClose();
					}}
				/>
			)}
		</dialog>
	);
}
