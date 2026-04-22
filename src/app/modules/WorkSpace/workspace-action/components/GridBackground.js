import React from "react";

const GridBackground = ({ containerWidth, rows = 20, borderRadius = 8, isPreview = false, isHomepage = false }) => {
	const rowHeight = 30;
	const margin = [12, 12];
	const containerPadding = [0, 0];
	
	const isMobile = containerWidth < 960;
	const cols = isMobile ? 6 : 12;
	
	const availableWidth = containerWidth ? containerWidth - 2 * containerPadding[1] : 0;
	const cellWidth = availableWidth > 0 ? (availableWidth - margin[1] * (cols - 1)) / cols : 0;

	if (!containerWidth || cellWidth <= 0) {
		return null;
	}

	return (
		<div
			style={{
				position: "absolute",
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				pointerEvents: "none",
				zIndex: 0,
			}}
		>
			{Array.from({ length: rows }).map((_, rowIdx) =>
				Array.from({ length: cols }).map((_, colIdx) => (
					<div
						key={`grid-${rowIdx}-${colIdx}`}
						style={{
							position: "absolute",
							left: containerPadding[1] + colIdx * (cellWidth + margin[1]),
							top: containerPadding[0] + rowIdx * (rowHeight + margin[0]),
							width: cellWidth,
							height: rowHeight,
							border: isPreview || isHomepage ? "none" : "1px dashed #D9D9D9",
							borderRadius: isPreview || isHomepage ? 0 : borderRadius,
							background: "transparent",
						}}
					/>
				))
			)}
		</div>
	);
};

export default GridBackground;

