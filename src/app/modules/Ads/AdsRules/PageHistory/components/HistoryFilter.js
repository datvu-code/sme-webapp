import { Field, Formik } from "formik";
import React, { useEffect, useRef } from "react";
import { useIntl } from "react-intl";
import { InputVertical, ReSelectVertical } from "../../../../../../ui/common";
import { HISTORY_FILTER_PARAMS, STATUS_OPTIONS } from "../constants";
import DateRangePicker from "rsuite/DateRangePicker";
import { dateStringToDate, shouldDisableFutureDate } from "../../../utils";
import {
  useHistoryFilter,
  useOptionsCommon,
} from "@/app/modules/Ads/AdsRules/PageHistory/hooks";

const HistoryFilter = ({ initialValues, onSubmit }) => {
  const { formatMessage } = useIntl();
  const submitRef = useRef();

  const { apiPayload } = useHistoryFilter();

  const {
    channelOptions,
    advertiserOptions,
    loadingChannel,
    loadingAdvertisers,
  } = useOptionsCommon({
    advertiserSearch: {
      status: 1,
      connector_channel_code: apiPayload.connector_channel_code,
    },
  });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Enter") {
        submitRef.current.click();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [submitRef]);

  return (
    <div className="tw-mb-4 tw-w-full">
      <Formik
        enableReinitialize
        initialValues={initialValues}
        onSubmit={onSubmit}
      >
        {({ handleSubmit, setFieldValue, values }) => {
          const createdAtPickerValue =
            values[HISTORY_FILTER_PARAMS.created_at]?.length === 2
              ? [
                  dateStringToDate(values[HISTORY_FILTER_PARAMS.created_at][0]),
                  dateStringToDate(values[HISTORY_FILTER_PARAMS.created_at][1]),
                ]
              : null;
          return (
            <form
              onSubmit={handleSubmit}
              className="tw-w-full tw-flex tw-gap-4 tw-items-center"
            >
              <Field
                name={HISTORY_FILTER_PARAMS.name}
                component={InputVertical}
                type="text"
                leftIcon={<i className="flaticon2-search-1 icon-md"></i>}
                placeholder={formatMessage({
                  defaultMessage: "Nhập tên quy tắc, tên chiến dịch, ID",
                })}
                onBlurChange={() => {
                  handleSubmit();
                }}
                autoComplete="off"
              />

              <Field
                name={HISTORY_FILTER_PARAMS.created_at}
                component={DateRangePicker}
                value={createdAtPickerValue}
                character={" - "}
                className="custome__style__input__date w-100"
                format={"dd/MM/yyyy HH:mm"}
                placeholder={formatMessage({
                  defaultMessage: "Chọn thời gian thực thi quy tắc",
                })}
                cleanable={false}
                shouldDisableDate={shouldDisableFutureDate}
                onChange={(dates) => {
                  setFieldValue(HISTORY_FILTER_PARAMS.created_at, dates);
                  handleSubmit();
                }}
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

              <Field
                name={HISTORY_FILTER_PARAMS.channel}
                component={ReSelectVertical}
                isForUT02={true}
                isMapValue
                onBlur={() => {
                  handleSubmit();
                }}
                isClearable={false}
                options={channelOptions}
                isLoading={loadingChannel}
                placeholder={formatMessage({
                  defaultMessage: "Chọn sàn",
                })}
                formatOptionLabel={(option) => (
                  <div>
                    <img
                      src={option.logo}
                      alt={option.label}
                      style={{ width: 20, height: 20, marginRight: 8 }}
                    />
                    {option.label}
                  </div>
                )}
              />

              <Field
                name={HISTORY_FILTER_PARAMS.advertiser}
                component={ReSelectVertical}
                isForUT02={true}
                isMapValue
                isMulti
                onBlur={() => {
                  handleSubmit();
                }}
                options={advertiserOptions}
                isLoading={loadingAdvertisers}
                placeholder={formatMessage({
                  defaultMessage: "Chọn tài quản quảng cáo",
                })}
              />

              <Field
                name={HISTORY_FILTER_PARAMS.status}
                component={ReSelectVertical}
                isForUT02={true}
                isMulti
                isMapValue
                onBlur={() => {
                  handleSubmit();
                }}
                options={STATUS_OPTIONS}
                placeholder={formatMessage({
                  defaultMessage: "Chọn kết quả thực thi",
                })}
              />

              <button type="submit" className="tw-hidden" ref={submitRef} />
            </form>
          );
        }}
      </Formik>
    </div>
  );
};

export { HistoryFilter };
