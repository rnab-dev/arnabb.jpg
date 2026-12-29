"use client";
import { useState } from "react";
export default function ProtectedPreviewFrame({
	src,
	title,
}: {
	src: string;
	title: string;
}) {
	const [width, setWidth] = useState(1440);
	return (
		<section className="protected-preview">
			<fieldset
				aria-label="Preview width"
				style={{
					border: 0,
					padding: 0,
					display: "flex",
					gap: 12,
					margin: "16px 0",
				}}
			>
				<button
					type="button"
					aria-pressed={width === 1440}
					onClick={() => setWidth(1440)}
				>
					Desktop · 1440px
				</button>
				<button
					type="button"
					aria-pressed={width === 390}
					onClick={() => setWidth(390)}
				>
					Mobile · 390px
				</button>
			</fieldset>
			<div style={{ overflow: "auto", maxWidth: "100%" }}>
				<iframe
					title={title}
					src={src}
					style={{
						width,
						maxWidth: "none",
						height: 900,
						border: "1px solid #D5CFC3",
						display: "block",
					}}
				/>
			</div>
		</section>
	);
}
