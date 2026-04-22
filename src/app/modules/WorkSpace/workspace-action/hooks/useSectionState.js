import { useState, useCallback } from "react";
import { canAddMultiple, SECTION_TYPE_IDS } from "../constants/sectionTypes";

export const useSectionState = () => {
	const [addedSections, setAddedSections] = useState({
		[SECTION_TYPE_IDS.REPORT]: false,
		[SECTION_TYPE_IDS.ERROR]: false,
		[SECTION_TYPE_IDS.NEWS]: false,
	});

	const isSectionAdded = useCallback(
		(sectionType) => {
			return addedSections[sectionType] || false;
		},
		[addedSections]
	);

	const canAddSection = useCallback(
		(sectionType) => {
			if (canAddMultiple(sectionType)) {
				return true;
			}
			return !isSectionAdded(sectionType);
		},
		[isSectionAdded]
	);

	const markSectionAdded = useCallback((sectionType) => {
		setAddedSections((prev) => ({
			...prev,
			[sectionType]: true,
		}));
	}, []);

	const markSectionRemoved = useCallback((sectionType) => {
		if (!canAddMultiple(sectionType)) {
			setAddedSections((prev) => ({
				...prev,
				[sectionType]: false,
			}));
		}
	}, []);

	return {
		addedSections,
		canAddSection,
		markSectionAdded,
		markSectionRemoved,
	};
};

