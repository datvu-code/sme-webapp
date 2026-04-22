import React, { createContext, useContext, useRef, useCallback, useState } from "react";
import { useSectionState } from "../hooks/useSectionState";
import { SECTION_TYPE_IDS } from "../constants/sectionTypes";

const SectionContext = createContext(null);

export const useSectionContext = () => {
	const context = useContext(SectionContext);
	return context;
};

export const SectionProvider = ({ children }) => {
	const { addedSections, canAddSection, markSectionAdded, markSectionRemoved } = useSectionState();
	const [sectionsCount, setSectionsCount] = useState(0);

	const addSectionRef = useRef(null);
	const addNewsSectionRef = useRef(null);
	const addErrorSectionRef = useRef(null);
	const getWorkspaceDataRef = useRef(null);

	const handleAddSection = useCallback(
		(sectionType) => {
			if (!canAddSection(sectionType)) {
				return false;
			}

			if (sectionType === SECTION_TYPE_IDS.REPORT) {
				if (addSectionRef.current) {
					addSectionRef.current();
					return true;
				}
			} else if (sectionType === SECTION_TYPE_IDS.NEWS) {
				if (addNewsSectionRef.current) {
					const success = addNewsSectionRef.current();
					if (success) {
						markSectionAdded(sectionType);
					}
					return success;
				}
			} else if (sectionType === SECTION_TYPE_IDS.ERROR) {
				if (addErrorSectionRef.current) {
					const success = addErrorSectionRef.current();
					if (success) {
						markSectionAdded(sectionType);
					}
					return success;
				}
			}

			return false;
		},
		[canAddSection, markSectionAdded]
	);

	const handleSectionRemoved = useCallback(
		(sectionType) => {
			markSectionRemoved(sectionType);
		},
		[markSectionRemoved]
	);

	const value = {
		addedSections,
		canAddSection,
		addSection: handleAddSection,
		onSectionRemoved: handleSectionRemoved,
		markSectionAdded,
		sectionsCount,
		setSectionsCount,
		refs: {
			addSection: addSectionRef,
			addNewsSection: addNewsSectionRef,
			addErrorSection: addErrorSectionRef,
			getWorkspaceData: getWorkspaceDataRef,
		},
	};

	return <SectionContext.Provider value={value}>{children}</SectionContext.Provider>;
};

