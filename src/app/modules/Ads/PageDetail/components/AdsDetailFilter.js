import React from "react";
import { useIntl } from "react-intl";
import DateRangePicker from "rsuite/DateRangePicker";
import TimeRangePicker from "rsuite/TimeRangePicker";
import dayjs from "dayjs";
import { useAdsFilter } from "../../hooks";
import { dateStringToDate, isSameDayRange } from "../../utils";

const MAX_DAYS = 180;

const shouldDisableDate = (date) => {
  const today = dayjs().endOf("day");
  const minDate = today.subtract(MAX_DAYS, "day").startOf("day");

  if (dayjs(date).isAfter(today)) return true;
  if (dayjs(date).isBefore(minDate)) return true;

  return false;
};

const AdsDetailFilter = ({ filters }) => {
  const { formatMessage } = useIntl();

  const {
    rangeTime,
    presetRanges,
    rangeHour,
    handleChangeRangeTime,
    handleChangeHourRange,
  } = useAdsFilter();

  const isSameDay = isSameDayRange(rangeTime);

  return (
    <div className="row">
      <div className="col-3">
        <DateRangePicker
          value={[
            dateStringToDate(rangeTime[0]),
            dateStringToDate(rangeTime[1]),
          ]}
          cleanable={false}
          character={" - "}
          className="custome__style__input__date w-100"
          format={"dd/MM/yyyy"}
          onChange={handleChangeRangeTime}
          shouldDisableDate={shouldDisableDate}
          ranges={presetRanges}
          locale={{
            sunday: "CN",
            monday: "T2",
            tuesday: "T3",
            wednesday: "T4",
            thursday: "T5",
            friday: "T6",
            saturday: "T7",
            ok: formatMessage({ defaultMessage: "Đồng ý" }),
            today: formatMessage({ defaultMessage: "Hôm nay" }),
            yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
            hours: formatMessage({ defaultMessage: "Giờ" }),
            minutes: formatMessage({ defaultMessage: "Phút" }),
            seconds: formatMessage({ defaultMessage: "Giây" }),
            formattedMonthPattern: "MM/yyyy",
            formattedDayPattern: "dd/MM/yyyy",
            last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
          }}
        />
      </div>

      {isSameDay && (
        <div className="col-2">
          <TimeRangePicker
            className="custome__style__input__date w-100"
            character={" - "}
            placeholder={formatMessage({ defaultMessage: "Chọn giờ" })}
            format="HH:mm"
            onChange={handleChangeHourRange}
            value={rangeHour}
            locale={{
              ok: formatMessage({ defaultMessage: "Đồng ý" }),
              hours: formatMessage({ defaultMessage: "Giờ" }),
              minutes: formatMessage({ defaultMessage: "Phút" }),
            }}
          />
        </div>
      )}
    </div>
  );
};

export { AdsDetailFilter };
