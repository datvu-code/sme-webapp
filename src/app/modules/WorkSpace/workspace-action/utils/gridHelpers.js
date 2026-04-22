// Default minimum height for sections (outer grid rows)
export const DEFAULT_SECTION_MIN_H = 8;

export const overlaps = (x1, y1, w1, h1, x2, y2, w2, h2) => {
	const noOverlap =
		x1 + w1 <= x2 || // rectangle 1 right <= rectangle 2 left
		x2 + w2 <= x1 || // rectangle 2 right <= rectangle 1 left
		y1 + h1 <= y2 || // rectangle 1 bottom <= rectangle 2 top
		y2 + h2 <= y1;   // rectangle 2 bottom <= rectangle 1 top
	return !noOverlap;
};

export const findFirstFit = (items, w, h, cols = 12, maxRows) => {
	// Nếu không có items, đặt ở (0, 0)
	if (!items || items.length === 0) {
		return { x: 0, y: 0 };
	}

	// Scan từ trên xuống, trái sang phải để tìm vị trí đầu tiên phù hợp
	for (let y = 0; y <= maxRows - h; y++) {
		for (let x = 0; x <= cols - w; x++) {
			// Kiểm tra overlap với tất cả items hiện có
			const collides = items.some((item) => {
				const ix = item.x || 0;
				const iy = item.y || 0;
				const iw = item.w || 1;
				const ih = item.h || 1;
				return overlaps(x, y, w, h, ix, iy, iw, ih);
			});

			if (!collides) {
				return { x, y };
			}
		}
	}

	// Không tìm được chỗ
	return null;
};


export const validateLayoutRows = (layout, maxRows) => {
	if (!layout || layout.length === 0) return true;
	const maxRow = Math.max(...layout.map((item) => (item.y || 0) + (item.h || 0)));
	return maxRow <= maxRows;
};

export const getMaxRowsForSection = (
	sectionHeight,
) => {
	return sectionHeight - 2;
};

export const getSectionMinHeight = (sectionId, innerLayouts) => {
	const widgets = innerLayouts[sectionId] || [];
	// Nếu không có widgets, trả về default minH
	if (widgets.length === 0) {
		return DEFAULT_SECTION_MIN_H;
	}
	
	// Tính max(y + h) của tất cả widgets (inner grid rows)
	const maxInnerRow = Math.max(
		...widgets.map((widget) => (widget.y || 0) + (widget.h || 1)),
		0
	);
	
	// Nếu không có widget nào hợp lệ, trả về default minH
	if (maxInnerRow === 0) {
		return DEFAULT_SECTION_MIN_H;
	}
	
	const minHeight = maxInnerRow + 2;
    return Math.max(minHeight, DEFAULT_SECTION_MIN_H);
};

