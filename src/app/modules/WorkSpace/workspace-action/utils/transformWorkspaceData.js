import { SECTION_TYPE_IDS } from "../constants/sectionTypes";

export const transformWorkspaceDataForAPI = (workspaceData) => {
	const sessions = workspaceData.sections.map((section) => {
		const baseSession = {
			i: section.i,
			id: section.i,
			type: section.type,
			x: section.x,
			y: section.y,
			w: section.w,
			h: section.h,
			minW: section.minW,
			minH: section.minH,
			title: section.title,
		};

		if (section.link) {
			baseSession.link = section.link;
		}
		if (section.type === SECTION_TYPE_IDS.REPORT) {
			baseSession.list_widget = section.widgets || [];
		} else if (section.type === SECTION_TYPE_IDS.ERROR) {
			// Type "alerts" - lưu id lỗi/cảnh báo theo từng tab
			baseSession.list_id_error = section.list_id_error || [];
			baseSession.list_id_warning = section.list_id_warning || [];
		}

		return baseSession;
	});

	return { sessions };
};

