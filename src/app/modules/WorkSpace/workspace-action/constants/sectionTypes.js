/**
 * Section Types Configuration Registry
 * 
 * Centralized configuration for all section types in the grid layout.
 * This makes it easy to add new section types and maintain consistency.
 */

export const SECTION_TYPE_IDS = {
	REPORT: "dashboard",
	NEWS: "news_feed",
	ERROR: "alerts",
};

export const SECTION_TYPES = {
	REPORT: {
		id: SECTION_TYPE_IDS.REPORT,
		defaultTitle: "New Section",
		defaultSize: { w: 4, h: 8 },
		minSize: { w: 4, h: 8 },
		canAddMultiple: true,
		component: "ReportSection",
	},
	NEWS: {
		id: SECTION_TYPE_IDS.NEWS,
		defaultTitle: "Tin tức",
		defaultSize: { w: 4, h: 8 },
		minSize: { w: 4, h: 8 },
		canAddMultiple: false,
		component: "NewsSection",
	},
	ERROR: {
		id: SECTION_TYPE_IDS.ERROR,
		defaultTitle: "Lỗi & Cảnh báo",
		defaultSize: { w: 4, h: 8 },
		minSize: { w: 4, h: 8 },
		canAddMultiple: false,
		component: "ErrorSection",
	},
};

export const getSectionTypeConfig = (sectionTypeId) => {
	if (!sectionTypeId) return null;
	// Try lookup by id (dashboard, news_feed, alerts)
	return Object.values(SECTION_TYPES).find(config => config.id === sectionTypeId) || null;
};

export const canAddMultiple = (sectionTypeId) => {
	const config = getSectionTypeConfig(sectionTypeId);
	return config?.canAddMultiple ?? false;
};

export const getDefaultSectionConfig = (sectionTypeId) => {
	const config = getSectionTypeConfig(sectionTypeId);
	if (!config) {
		// Fallback to REPORT if type not found
		const reportConfig = SECTION_TYPES.REPORT;
		return {
			id: reportConfig.id,
			title: reportConfig.defaultTitle,
			size: reportConfig.defaultSize,
			minSize: reportConfig.minSize,
		};
	}

	return {
		id: config.id,
		title: config.defaultTitle,
		size: config.defaultSize,
		minSize: config.minSize,
		component: config.component,
	};
};


