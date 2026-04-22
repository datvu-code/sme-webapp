import { getLabelFromOptions } from "../../../../utils/conditionUtils";
import {
  ACTION_STATUS_OPTIONS,
  APPLY_STATUS_TYPE,
  DAILY,
  SPECIFIED_DAY,
} from "../../constants";
import {
  GROUP_OPERATOR_TYPE,
  METRIC_NAME_TYPE,
  metricNameTypeOptions,
} from "../../../constants/AdsRuleConstant";
import { ACTION_STATUS, METRIC_LABEL_CONFIG } from "../../constants/historyConstant";
import _ from "lodash";
import { formatNumberToCurrency } from "../../../../../../../utils";

const METRIC_NAMES_WITH_VND_SUFFIX = new Set([
  METRIC_NAME_TYPE.COST,
  METRIC_NAME_TYPE.BUDGET,
]);

const WEEKDAY_VALUE_TO_LABEL = {
  0: "Chủ nhật",
  1: "Thứ 2",
  2: "Thứ 3",
  3: "Thứ 4",
  4: "Thứ 5",
  5: "Thứ 6",
  6: "Thứ 7",
};

const toSortedUniqueInts = (values) => {
  if (!Array.isArray(values)) return [];

  const normalized = values
    .map((v) => (typeof v === "string" ? Number(v) : v))
    .filter((v) => Number.isInteger(v) && !Number.isNaN(v));

  return Array.from(new Set(normalized)).sort((a, b) => a - b);
};

const compressIntRanges = (sortedInts) => {
  const result = [];
  if (!sortedInts.length) return result;

  let start = sortedInts[0];
  let prev = sortedInts[0];

  const flush = () => {
    // Merge only when we have >= 3 consecutive days; for 2 days, keep two separate pills.
    if (start === prev) {
      result.push(`Ngày ${start}`);
      return;
    }

    const length = prev - start + 1;
    if (length === 2) {
      result.push(`Ngày ${start}`);
      result.push(`Ngày ${prev}`);
      return;
    }

    result.push(`Ngày ${start} - ${prev}`);
  };

  for (let i = 1; i < sortedInts.length; i++) {
    const current = sortedInts[i];
    if (current === prev + 1) {
      prev = current;
      continue;
    }
    flush();
    start = current;
    prev = current;
  }

  flush();
  return result;
};

const mapMonthValuesToPills = (months) => {
  const values = toSortedUniqueInts(months);
  return values.map((m) => `Tháng ${m}`);
};

const mapWeekdayValuesToPills = (weekdays) => {
  const values = toSortedUniqueInts(weekdays);
  return values.map((d) => WEEKDAY_VALUE_TO_LABEL[d]).filter(Boolean);
};

const mapDayOfMonthValuesToPills = (days) => {
  const values = toSortedUniqueInts(days);
  return compressIntRanges(values);
};

const mapTimeRangesToPills = (timeRanges) => {
  if (!Array.isArray(timeRanges)) return [];

  return timeRanges
    .map((tr) => {
      const start = tr?.start_time;
      const end = tr?.end_time;

      if (!start && !end) return null;
      if (start && end) return `${start} - ${end}`;
      return start || end;
    })
    .filter(Boolean);
};

const mapCondTimeToPills = (condTime) => {
  if (typeof condTime !== "string" || !condTime) return [];
  return [condTime];
};

const getAutoConfigTimeCriteria = (selectedRawData) => {
  const condTimeType = selectedRawData?.cond_time_type;
  const condTimeItems =
    condTimeType === DAILY
      ? []
      : mapCondTimeToPills(selectedRawData?.cond_time);

  if (condTimeType === DAILY) {
    const monthItems = mapMonthValuesToPills(selectedRawData?.ignore_months);
    const weekdayItems = mapWeekdayValuesToPills(
      selectedRawData?.ignore_weekdays,
    );
    const dayItems = mapDayOfMonthValuesToPills(selectedRawData?.ignore_days);
    const hourItems = mapTimeRangesToPills(selectedRawData?.ignore_hours);

    return {
      condTimeType,
      monthItems,
      weekdayItems,
      dayItems,
      hourItems,
      condTimeItems,
      monthLabel: "Tháng",
    };
  }

  const dayItems = mapDayOfMonthValuesToPills(selectedRawData?.cond_apply_days);
  const hourItems = mapTimeRangesToPills(selectedRawData?.cond_apply_hours);

  return {
    condTimeType: condTimeType || SPECIFIED_DAY,
    monthItems: [],
    weekdayItems: [],
    dayItems,
    hourItems,
    condTimeItems,
    monthLabel: "Tháng",
  };
};

const formatTimeToHHmm = (value) => {
  if (!value) return "--";

  const raw = String(value);
  const match = raw.match(/(\d{2}:\d{2})/);
  return match ? match[1] : "--";
};
const getApplyStatusDisplay = (applyStatus) => {
  switch (applyStatus) {
    case APPLY_STATUS_TYPE.CONDITION_PASS:
      return { text: "Thỏa mãn", className: "tw-text-green-600" };
    case APPLY_STATUS_TYPE.CONDITION_FAIL:
      return { text: "Không thỏa mãn", className: "tw-text-red-600" };
    case APPLY_STATUS_TYPE.NOT_CHECK:
      return { text: "Không kiểm tra", className: "tw-text-gray-500" };
    default:
      return undefined;
  }
};

const getGroupOperatorText = (groupOperator) => {
  switch (groupOperator) {
    case GROUP_OPERATOR_TYPE.AND:
      return "Tất cả điều kiện đều cần thỏa mãn";
    case GROUP_OPERATOR_TYPE.OR:
      return "Chỉ cần 1 điều kiện thỏa mãn";
    default:
      return null;
  }
};

const parseEvidenceMetricPayload = (raw) => {
  if (raw == null || raw === "") return null;
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return null;
};

const hasMeaningfulString = (v) => v != null && String(v).trim() !== "";

const formatEvidenceMetricDisplay = (evidenceMetricRaw) => {
  const items = parseEvidenceMetricPayload(evidenceMetricRaw);
  if (!items?.length) {
    if (typeof evidenceMetricRaw === "string" && evidenceMetricRaw.trim()) {
      return evidenceMetricRaw;
    }
    return "--";
  }

  const lines = items
    .filter((entry) => hasMeaningfulString(entry?.metric_name))
    .map((entry) => {
      const metricLabel =
        getLabelFromOptions(metricNameTypeOptions, entry.metric_name) ||
        String(entry.metric_name);
      let value = hasMeaningfulString(entry.left_value)
        ? String(entry.left_value)
        : hasMeaningfulString(entry.right_value)
        ? String(entry.right_value)
        : "--";
      if (
        value !== "--" &&
        METRIC_NAMES_WITH_VND_SUFFIX.has(entry.metric_name)
      ) {
        value = `${value} VNĐ`;
      }
      return `${metricLabel}: ${value}`;
    });

  return lines.length ? lines.join("\n") : "--";
};

const EXECUTION_ACTION_METRIC_KEYS = [
  METRIC_NAME_TYPE.BUDGET,
  METRIC_NAME_TYPE.ROAS,
  ACTION_STATUS,
];

const formatExecutionMetricValue = (metricKey, value) => {
  if (_.isNil(value)) {
    return "--";
  }

  if (metricKey === METRIC_NAME_TYPE.BUDGET) {
    return `${formatNumberToCurrency(value)} VNĐ`;
  }

  if (metricKey === ACTION_STATUS) {
    return ACTION_STATUS_OPTIONS?.[value]?.label || "--";
  }

  return value;
};

const getExecutionActions = (selectedRawData) => {
  const before = selectedRawData?.apply_field_before || {};
  const after = selectedRawData?.apply_field_after || {};

  return EXECUTION_ACTION_METRIC_KEYS.filter((metricKey) => {
    return !(_.isNil(before?.[metricKey]) && _.isNil(after?.[metricKey]));
  }).map((metricKey) => {
    const beforeValue = before?.[metricKey];
    const afterValue = after?.[metricKey];

    if (metricKey === ACTION_STATUS) {
      return {
        key: metricKey,
        label: METRIC_LABEL_CONFIG?.[metricKey]?.label || metricKey,
        oldValue: formatExecutionMetricValue(metricKey, beforeValue),
        newValue: formatExecutionMetricValue(metricKey, afterValue),
        changeValue: "--",
      };
    }

    const hasBothValue = !(_.isNil(beforeValue) || _.isNil(afterValue));
    const changeValue = hasBothValue
    ? _.round(_.toNumber(afterValue) - _.toNumber(beforeValue), 10)
    : null;

    return {
      key: metricKey,
      label: METRIC_LABEL_CONFIG?.[metricKey]?.label || metricKey,
      oldValue: formatExecutionMetricValue(metricKey, beforeValue),
      newValue: formatExecutionMetricValue(metricKey, afterValue),
      changeValue: hasBothValue
        ? formatExecutionMetricValue(metricKey, changeValue)
        : "--",
    };
  });
};

export {
  getAutoConfigTimeCriteria,
  getApplyStatusDisplay,
  formatTimeToHHmm,
  getGroupOperatorText,
  formatEvidenceMetricDisplay,
  getExecutionActions,
};
