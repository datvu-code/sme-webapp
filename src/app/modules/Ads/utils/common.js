import { pickBy } from "lodash";

export const createUniqueFieldTest = (fieldName, errorMessage) => {
  return function(items) {
    if (!items || items.length === 0) return true;

    const seen = new Map();

    for (let index = 0; index < items.length; index++) {
      const value = items[index]?.[fieldName];
      if (!value) continue;

      if (seen.has(value)) {
        return this.createError({
          path: `${this.path}[${index}].${fieldName}`,
          message: errorMessage,
        });
      } else {
        seen.set(value, index);
      }
    }

    return true;
  };
};

// Helper function to compare time strings (format: "HH:mm" or "HH:mm:ss")
const compareTime = (timeA, timeB) => {
  if (!timeA || !timeB) return 0;

  // Handle both "HH:mm" and "HH:mm:ss" formats
  const partsA = timeA.split(":").map(Number);
  const partsB = timeB.split(":").map(Number);

  const hA = partsA[0];
  const mA = partsA[1] || 0;
  const hB = partsB[0];
  const mB = partsB[1] || 0;

  if (hA !== hB) return hA < hB ? -1 : 1;
  if (mA !== mB) return mA < mB ? -1 : 1;
  return 0;
};

export const createNonOverlappingTimeRangesTest = (errorMessage) => {
  return function(items) {
    if (!items || items.length <= 1) return true;

    const validItems = items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item?.start_time && item?.end_time);

    for (let i = 0; i < validItems.length; i++) {
      const { item: item1 } = validItems[i];
      const S1 = item1.start_time;
      const E1 = item1.end_time;

      for (let j = i + 1; j < validItems.length; j++) {
        const { item: item2, index: index2 } = validItems[j];
        const S2 = item2.start_time;
        const E2 = item2.end_time;

        const isOverlapping =
          compareTime(E2, S1) >= 0 && compareTime(S2, E1) <= 0;

        if (isOverlapping) {
          return this.createError({
            path: `${this.path}[${index2}].start_time`,
            message: errorMessage,
          });
        }
      }
    }

    return true;
  };
};

export const cleanQueryParams = (params) => {
  if (!params || typeof params !== "object") return {};

  return pickBy(params, (value) => {
    if (Array.isArray(value)) {
      return value.some((v) => v !== null && v !== undefined && v !== "");
    }

    return value !== null && value !== undefined && value !== "";
  });
};

export const getSelectedOptions = (options, values) => {
  const safeOptions = Array.isArray(options) ? options : [];

  if (values === null || values === undefined) {
    return [];
  }

  if (Array.isArray(values)) {
    if (values.length === 0) {
      return [];
    }

    return safeOptions.filter((opt) => values.some((v) => v == opt.value));
  }

  return safeOptions.filter((opt) => values == opt.value);
};

export const getSelectedOption = (options, value) => {
  const safeOptions = Array.isArray(options) ? options : [];
  return safeOptions.find((opt) => opt.value == value) ?? null;
};