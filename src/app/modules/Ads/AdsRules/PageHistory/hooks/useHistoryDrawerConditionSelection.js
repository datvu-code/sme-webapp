import { useEffect, useMemo, useState } from "react";
import { APPLY_STATUS_TYPE, CONFIG_COND_TIME_TYPE } from "../constants";
import { formatDateByPattern } from "../../../utils/dateUtils";

const FORMAT = "DD/MM/YYYY HH:mm";

const toConditionRows = (items) => {
  return (items || []).map((item) => ({
    key: item?.id,
    label: item?.name || "--",
    priority: item?.priority,
    status: item?.apply_status,
    rawData: item,
  }));
};

const useHistoryDrawerConditionSelection = ({ groupItems, record } = {}) => {
  const [criteriaExpanded, setCriteriaExpanded] = useState({
    months: false,
    weekdays: false,
    dates: false,
    hours: false,
    condTime: false,
  });

  const [selectedConditionId, setSelectedConditionId] = useState(null);

  const conditionRows = useMemo(
    () => toConditionRows(groupItems),
    [groupItems]
  );

  const defaultSelectedConditionId = useMemo(() => {
    if (!conditionRows.length) return null;

    const firstPassRow = conditionRows.find(
      (row) => row?.status === APPLY_STATUS_TYPE.CONDITION_PASS
    );
    return firstPassRow?.key ?? null;
  }, [conditionRows]);

  useEffect(() => {
    const selectedStillExists = conditionRows.some(
      (row) => row?.key === selectedConditionId
    );

    if (!selectedStillExists) {
      setSelectedConditionId(defaultSelectedConditionId);
    }
  }, [conditionRows, selectedConditionId, defaultSelectedConditionId]);

  const handleRowClick = (row) => {
    setSelectedConditionId(row.key);
  };

  const selectedConditionRow = useMemo(
    () => conditionRows.find((row) => row.key === selectedConditionId) || null,
    [conditionRows, selectedConditionId]
  );

  const selectedRawData = selectedConditionRow?.rawData;

  const getLabelCondTime = useMemo(() => {
    return CONFIG_COND_TIME_TYPE[selectedRawData?.cond_time_type]?.label;
  }, [selectedRawData]);

  const getCondTime = useMemo(() => {
    return record?.run_time
      ? formatDateByPattern(record?.run_time, FORMAT)
      : "--";
  }, [record]);

  return {
    conditionRows,
    selectedConditionRow,
    selectedRawData,
    criteriaExpanded,
    setCriteriaExpanded,
    handleRowClick,
    getLabelCondTime,
    getCondTime,
  };
};

export { useHistoryDrawerConditionSelection };

