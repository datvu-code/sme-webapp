import React, { useMemo, useCallback } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { PROGRAM_TYPE_OPTIONS } from "./const";
import queryString from "querystring";
import Tab from "../../../ui/common/Tab";

const LoyaltyProgramTabs = ({
  programType,
  onProgramTypeChange,
  showOnlyOnPath = "/loyalty/program-list",
  className = "",
}) => {
  const history = useHistory();
  const location = useLocation();

  const showTabs = showOnlyOnPath ? location.pathname === showOnlyOnPath : true;

  const handleProgramTypeChange = useCallback(
    (selectedType) => {
      onProgramTypeChange?.(selectedType);
      const params = queryString.parse(location.search.slice(1, 100000));
      const query = {
        ...params,
        program_type: selectedType,
        page: 1,
      };
      history.push(`${location.pathname}?${queryString.stringify(query)}`);
    },
    [history, location.pathname, location.search, onProgramTypeChange]
  );

  const handleTabClick = useCallback(
    (tab) => {
      handleProgramTypeChange(tab.value);
    },
    [handleProgramTypeChange]
  );

  const tabs = useMemo(
    () =>
      PROGRAM_TYPE_OPTIONS.map((opt) => ({
        value: opt.value,
        label: opt.title,
        isActive: (tab) => programType === tab.value,
      })),
    [programType]
  );

  if (!showTabs) return null;

  return <Tab tabs={tabs} onTabClick={handleTabClick} className={className} />;
};

export default LoyaltyProgramTabs; 