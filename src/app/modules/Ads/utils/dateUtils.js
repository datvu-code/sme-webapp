import dayjs from "dayjs";

export const formatDate = (date) => dayjs(date).format("YYYY-MM-DD");
export const formatDateTime = (date) =>
  dayjs(date).format("YYYY-MM-DD HH:mm:ss");

export const formatDateByPattern = (date, pattern = "YYYY-MM-DD") => {
  if (!date) return null;
  const d = dayjs(date);
  if (!d.isValid()) return null;
  return d.format(pattern);
};

export const toUnixRange = (from, to) => [
  formatDate(dayjs(from).startOf("day")),
  formatDate(dayjs(to).endOf("day")),
];

export const todayRange = () => toUnixRange(dayjs(), dayjs());

export const yesterdayRange = () => {
  const yesterday = dayjs().subtract(1, "day");
  return toUnixRange(yesterday, yesterday);
};

export const daysAgoRange = (days) =>
  toUnixRange(dayjs().subtract(days, "day"), dayjs());

export const dateStringToDate = (date) => dayjs(date).toDate();

export const disabledPastDate = (date) => {
  const dateUnix = dayjs(date)
    .startOf("day")
    .unix();
  const todayUnix = dayjs()
    .startOf("day")
    .unix();
  return dateUnix < todayUnix;
};

export const shouldDisableFutureDate = (date) => {
  const dateUnix = dayjs(date).startOf("day").unix();
  const todayUnix = dayjs().startOf("day").unix();
  return dateUnix > todayUnix;
};

export const isValidDate = (value) => {
  if (!value) return false;
  if (!(value instanceof Date)) return false;
  return !isNaN(value.getTime());
};

export const dateToTimeString = (date) => {
  if (!date || !isValidDate(date)) return null;
  return `${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes()
  ).padStart(2, "0")}`;
};

export const timeStringToDate = (timeString) => {
  if (!timeString) return null;
  return dayjs(`2000-01-01 ${timeString}`, "YYYY-MM-DD HH:mm").toDate();
};

export const compareTime = (timeA, timeB) => {
  const [hA, mA] = timeA.split(":").map(Number);
  const [hB, mB] = timeB.split(":").map(Number);

  if (hA !== hB) return hA < hB ? -1 : 1;
  if (mA !== mB) return mA < mB ? -1 : 1;
  return 0;
};

// Disable end hours based on start time
export const disabledEndHours = (hour, startTime) => {
  if (!startTime) return false;

  const [startHour, startMinute] = startTime.split(":").map(Number);

  if (startMinute === 30) {
    return hour <= startHour;
  }

  return hour < startHour;
};

// Disable end minutes based on hour and start time
export const disabledEndMinutes = (minute, hour, startTime) => {
  if (!startTime) return false;

  const [startHour, startMinute] = startTime.split(":").map(Number);

  if (hour === startHour) {
    return minute <= startMinute;
  }

  return false;
};

export const disabledStartHours = (hour, endTime) => {
  if (!endTime) return false;

  const [endHour, endMinute] = endTime.split(":").map(Number);

  if (endMinute === 0) {
    return hour >= endHour;
  }

  return hour > endHour;
};

export const disabledStartMinutes = (minute, hour, endTime) => {
  if (!endTime) return false;

  const [endHour, endMinute] = endTime.split(":").map(Number);

  if (hour === endHour) {
    return minute >= endMinute;
  }

  return false;
};

// Format date range to datetime with start and end time
// Input: date string (YYYY-MM-DD) or array [start, end]
// Output: { start_time: "YYYY-MM-DD 00:00:00", end_time: "YYYY-MM-DD 23:59:59" }
export const formatDateRangeWithTime = (dateInput) => {
  if (!dateInput) return null;

  if (Array.isArray(dateInput)) {
    const [start, end] = dateInput;
    if (!start || !end) return null;

    return {
      start_time: formatDateTime(dayjs(start).startOf("day")),
      end_time: formatDateTime(dayjs(end).endOf("day")),
    };
  }

  // Single date
  return {
    start_time: formatDateTime(dayjs(dateInput).startOf("day")),
    end_time: formatDateTime(dayjs(dateInput).endOf("day")),
  };
};

export const formatDateTimeWithHour = (date) => {
  if (!date) return null;
  const d = dayjs(date);
  if (!d.isValid()) return null;
  return d
    .minute(0)
    .second(0)
    .format("YYYY-MM-DD HH:mm:ss");
};

export const isSameDayRange = (rangeTime) => {
  if (!rangeTime || rangeTime.length !== 2) return false;

  const [from, to] = rangeTime;
  if (!from || !to) return false;

  return dayjs(from).isSame(dayjs(to), "day");
};
export const timeRangeToHourParams = (value) => {
  if (!Array.isArray(value)) return {};

  const [from, to] = value;

  return {
    start_hour: from ? dayjs(from).hour() : undefined,
    end_hour: to ? dayjs(to).hour() : undefined,
  };
};

export const hourParamsToTimeRange = (startHour, endHour, baseDate) => {
  if (startHour == null || endHour == null) return null;

  const base = baseDate ?? dayjs();

  return [
    base
      .hour(Number(startHour))
      .minute(0)
      .second(0)
      .toDate(),
    base
      .hour(Number(endHour))
      .minute(59)
      .second(59)
      .toDate(),
  ];
};

export const formatDelayTime = (delayTime) => {
  const delayMinutes = Number(delayTime);

  if (!Number.isFinite(delayMinutes) || delayMinutes <= 0) {
    return "--";
  }

  const totalSeconds = Math.floor(delayMinutes * 60);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `Chậm hơn dự kiến: ${hours} giờ ${minutes} phút ${seconds} giây`;
};

export const toDateTimeRange = (from, to) => [
  formatDateTime(from),
  formatDateTime(to),
];

export const daysAgoDateTimeRange = (days) =>
  toDateTimeRange(
    dayjs().subtract(days, "day").startOf("day"),
    dayjs().endOf("day")
  );

export const todayDateTimeRange = () =>
  toDateTimeRange(dayjs().startOf("day"), dayjs().endOf("day"));

export const formatDateTimeRange = (dateInput) => {
  if (!dateInput) return null;

  if (Array.isArray(dateInput)) {
    const [start, end] = dateInput;
    if (!start || !end) return null;

    const startD = dayjs(start);
    const endD = dayjs(end);
    if (!startD.isValid() || !endD.isValid()) return null;

    return {
      start_time: startD.format("YYYY-MM-DD HH:mm:ss"),
      end_time: endD.format("YYYY-MM-DD HH:mm:ss"),
    };
  }

  const d = dayjs(dateInput);
  if (!d.isValid()) return null;

  return {
    start_time: d.format("YYYY-MM-DD HH:mm:ss"),
    end_time: d.format("YYYY-MM-DD HH:mm:ss"),
  };
};