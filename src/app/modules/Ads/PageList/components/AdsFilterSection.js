import React from "react";
import { useIntl } from "react-intl";
import Select from "react-select";
import makeAnimated from "react-select/animated";
import DateRangePicker from "rsuite/DateRangePicker";
import dayjs from "dayjs";
import { useAdsFilter } from "../../hooks";
import { dateStringToDate, isSameDayRange } from "../../utils";
import TimeRangePicker from "rsuite/TimeRangePicker";
import { ReSelectStandalone } from "@/ui/common";
import Card from "../../../../../ui/common/Card";

const MAX_DAYS = 180;

const shouldDisableDate = (date) => {
  const today = dayjs().endOf("day");
  const minDate = today.subtract(MAX_DAYS, "day").startOf("day");

  if (dayjs(date).isAfter(today)) return true;
  if (dayjs(date).isBefore(minDate)) return true;

  return false;
};

const AdsFilterSection = () => {
  const { formatMessage } = useIntl();
  // const animatedComponents = makeAnimated();

  const {
    rangeTime,
    presetRanges,
    channelsActive,
    currentChannels,
    optionsStores,
    currentStores,
    rangeHour,
    handleChangeRangeTime,
    handleChangeChannels,
    handleChangeStores,
    handleChangeHourRange,
    advertiserOptions,
    selectedAdvertisers,
    handleChangeAdvertisers,
    loadingStores,
  } = useAdsFilter();

  const isSameDay = isSameDayRange(rangeTime);

  const containerClasses = "tw-flex tw-flex-nowrap tw-gap-4 tw-overflow-x-auto";
  const itemClassSameDay = "tw-w-1/5 tw-min-w-[180px]";
  const itemClassNotSameDay = "tw-w-1/4 tw-min-w-[200px]";

  return (
    <Card className='tw-mb-4'>
      <div className={containerClasses}>
        {/* Khoảng thời gian */}
        <div className={isSameDay ? itemClassSameDay : itemClassNotSameDay}>
          <DateRangePicker
            value={[
              dateStringToDate(rangeTime[0]),
              dateStringToDate(rangeTime[1]),
            ]}
            cleanable={false}
            character={" - "}
            className="custome__style__input__date_single tw-w-full"
            format="dd/MM/yyyy"
            onChange={handleChangeRangeTime}
            placeholder={formatMessage({
              defaultMessage: "Chọn khoảng thời gian",
            })}
            shouldDisableDate={shouldDisableDate}
            ranges={presetRanges}
            onSelect={(value) => console.log(value)}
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
          <div className={`${itemClassSameDay} tw-flex tw-flex-col`}>
            <TimeRangePicker
              className="custome__style__input__date_single tw-w-full"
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

        {/* Sàn */}
        <div className={isSameDay ? itemClassSameDay : itemClassNotSameDay}>
          <ReSelectStandalone
            options={channelsActive}
            className="tw-w-full"
            placeholder={formatMessage({ defaultMessage: "Chọn sàn" })}
            // components={animatedComponents}
            value={currentChannels}
            isLoading={loadingStores}
            onChange={handleChangeChannels}
            formatOptionLabel={(option) => {
              return (
                <div>
                  {!!option.logo && (
                    <img
                      src={option.logo}
                      alt=""
                      style={{ width: 15, height: 15, marginRight: 4 }}
                    />
                  )}
                  {option.label}
                </div>
              );
            }}
          />
        </div>

        {/* Gian hàng */}
        <div className={isSameDay ? itemClassSameDay : itemClassNotSameDay}>
          <ReSelectStandalone
            options={optionsStores}
            className="tw-w-full"
            placeholder={formatMessage({ defaultMessage: "Chọn gian hàng" })}
            isClearable
            isMulti
            value={currentStores}
            isLoading={loadingStores}
            onChange={handleChangeStores}
            formatOptionLabel={(option) => {
              return (
                <div>
                  {!!option.logo && (
                    <img
                      src={option.logo}
                      alt=""
                      style={{ width: 15, height: 15, marginRight: 4 }}
                    />
                  )}
                  {option.label}
                </div>
              );
            }}
          />
        </div>

        {/* Tài khoản quảng cáo */}
        <div className={isSameDay ? itemClassSameDay : itemClassNotSameDay}>
          <ReSelectStandalone
            options={advertiserOptions}
            className="tw-w-full"
            placeholder={formatMessage({
              defaultMessage: "Chọn tài khoản quảng cáo",
            })}
            isClearable
            isMulti
            value={selectedAdvertisers}
            isLoading={loadingStores}
            onChange={handleChangeAdvertisers}
            formatOptionLabel={(option) => {
              return (
                <div>
                  {!!option.logo && (
                    <img
                      src={option.logo}
                      alt=""
                      style={{ width: 15, height: 15, marginRight: 4 }}
                    />
                  )}
                  {option.label}
                </div>
              );
            }}
          />
        </div>
      </div>
    </Card>
  );
};

export { AdsFilterSection };
