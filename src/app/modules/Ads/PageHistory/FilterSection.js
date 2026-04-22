import { Field, Formik, useFormikContext } from "formik";
import React, { useEffect, useRef } from "react";
import { useIntl } from "react-intl";
import Select from "react-select";
import DateRangePicker from "rsuite/DateRangePicker";
import { useAdvertiserOptions, useChannelOptions } from "../AdsRules/hooks";
import {
  SYNC_STATUS_OPTION,
  TYPE_CAMPAIGN_HISTORY_OPTION,
  UPDATED_BY_OPTION,
} from "../constants";
import {
  dateStringToDate,
  getSelectedOptions,
  toUnixRange,
  getSelectedOption,
} from "../utils";
import { HISTORY_SCRIPT } from "./HistoryScript";

const DEFAULT_ADVERTISER_STATUS = 1;
const DEFAULT_CHANNEL_CODE = "tiktok";

const FilterForm = ({ submitRef }) => {
  const { formatMessage } = useIntl();
  const { values, setFieldValue, handleSubmit } = useFormikContext();

  const { channelOptions, loading: loadingChannel } = useChannelOptions(
    DEFAULT_CHANNEL_CODE
  );

  const {
    advertiserOptions,
    loading: loadingAdvertiser,
  } = useAdvertiserOptions({
    status: DEFAULT_ADVERTISER_STATUS,
  });

  return (
    <form className="mb-5 mt-5" onSubmit={handleSubmit}>
      <div className="row align-items-center" style={{ flexWrap: "wrap" }}>
        <div className="col-3">
          <DateRangePicker
            value={
              values[HISTORY_SCRIPT.created_at]?.length === 2
                ? [
                  dateStringToDate(values[HISTORY_SCRIPT.created_at][0]),
                  dateStringToDate(values[HISTORY_SCRIPT.created_at][1]),
                  ]
                : null
            }
            cleanable={false}
            character={" - "}
            className="custom_date_range_picker-filter w-100"
            format={"dd/MM/yyyy"}
            onChange={(dates) => {
              if (!Array.isArray(dates) || dates.length !== 2) {
                setFieldValue(HISTORY_SCRIPT.created_at, []);
                handleSubmit();
                return;
              }
              const [from, to] = dates;
              if (!from || !to) {
                setFieldValue(HISTORY_SCRIPT.created_at, []);
                handleSubmit();
                return;
              }
              const [gt, lt] = toUnixRange(from, to);
              setFieldValue(HISTORY_SCRIPT.created_at, [gt, lt], false).then(
                () => {
                  handleSubmit();
                }
              );

            }}
            placeholder={formatMessage({
              defaultMessage: "Chọn khoảng thời gian",
            })}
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

        {/* Platform */}
        <div className="col-3" style={{ zIndex: 77 }}>
          <Field
            name={HISTORY_SCRIPT.channel}
            component={Select}
            className="w-100"
            isMulti
            value={getSelectedOptions(
              channelOptions,
              values[HISTORY_SCRIPT.channel]
            )}
            onChange={(option) => {
              setFieldValue(
                HISTORY_SCRIPT.channel,
                option && option.length > 0
                  ? option.map((item) => item.value)
                  : null
              );
            }}
            onBlur={() => {
              handleSubmit();
            }}
            options={channelOptions}
            placeholder={formatMessage({
              defaultMessage: "Chọn sàn",
            })}
            isClearable
            isLoading={loadingChannel}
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
        </div>

        {/* Advertiser */}
        <div className="col-3" style={{ zIndex: 77 }}>
          <Field
            name={HISTORY_SCRIPT.advertiser}
            className="w-100"
            isMulti
            value={getSelectedOptions(
              advertiserOptions,
              values[HISTORY_SCRIPT.advertiser]
            )}
            component={Select}
            options={advertiserOptions}
            placeholder={formatMessage({
              defaultMessage: "Chọn tài khoản quảng cáo",
            })}
            isClearable
            onChange={(option) => {
              setFieldValue(
                HISTORY_SCRIPT.advertiser,
                option && option.length > 0
                  ? option.map((item) => item.value)
                  : null
              );
            }}
            onBlur={() => {
              handleSubmit();
            }}
            isLoading={loadingAdvertiser}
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
        </div>

        {/* Campaign type */}
        <div className="col-3" style={{ zIndex: 77 }}>
          <Field
            name={HISTORY_SCRIPT.campaign}
            className="w-100"
            component={Select}
            value={getSelectedOptions(
              TYPE_CAMPAIGN_HISTORY_OPTION,
              values[HISTORY_SCRIPT.campaign]
            )}
            options={TYPE_CAMPAIGN_HISTORY_OPTION}
            isMulti
            onChange={(option) => {
              setFieldValue(
                HISTORY_SCRIPT.campaign,
                option && option.length > 0
                  ? option.map((item) => item.value)
                  : null
              );
            }}
            onBlur={() => {
              handleSubmit();
            }}
            isClearable
            placeholder="Chọn loại chiến dịch"
          />
        </div>
      </div>

      <div className="row mt-3">
        <div className="col-3" style={{ zIndex: 76 }}>
          <div className="input-icon">
            <input
              name={HISTORY_SCRIPT.search}
              type="text"
              className="form-control"
              placeholder={formatMessage({
                defaultMessage: "Tìm kiếm theo tên/ID đối tượng/chi tiết",
              })}
              value={values?.[HISTORY_SCRIPT.search] ?? ""}
              onChange={(e) => {
                setFieldValue(HISTORY_SCRIPT.search, e.target.value);
              }}
              onBlur={() => {
                handleSubmit();
              }}
              style={{ height: 37, borderRadius: 0, paddingLeft: "50px" }}
            />
            <span>
              <i className="flaticon2-search-1 icon-md ml-6"></i>
            </span>
          </div>
        </div>

        {/* Updated by */}
        <div className="col-3" style={{ zIndex: 76 }}>
          <Field
            name={HISTORY_SCRIPT.updated_by}
            component={Select}
            className="w-100"
            value={getSelectedOption(
              UPDATED_BY_OPTION,
              values[HISTORY_SCRIPT.updated_by]
            )}
            onChange={(option) => {
              setFieldValue(
                HISTORY_SCRIPT.updated_by,
                option ? option.value : null
              );
            }}
            onBlur={() => {
              handleSubmit();
            }}
            isClearable
            options={UPDATED_BY_OPTION}
            placeholder="Chọn loại thay đổi"
          />
        </div>

        {/* Sync status */}
        <div className="col-3" style={{ zIndex: 76 }}>
          <Field
            name={HISTORY_SCRIPT.status}
            component={Select}
            className="w-100"
            value={getSelectedOption(
              SYNC_STATUS_OPTION,
              values[HISTORY_SCRIPT.status]
            )}
            onChange={(option) => {
              setFieldValue(
                HISTORY_SCRIPT.status,
                option ? option.value : null
              );
            }}
            onBlur={() => {
              handleSubmit();
            }}
            isClearable
            options={SYNC_STATUS_OPTION}
            placeholder="Chọn trạng thái"
          />
        </div>
      </div>

      <button type="submit" ref={submitRef} style={{ display: "none" }} />
    </form>
  );
};

const FilterSection = ({ onFilter, initialValues = {} }) => {
  const submitRef = useRef();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Enter") {
        submitRef.current.click();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <Formik
      enableReinitialize
      initialValues={initialValues}
      validateOnMount={false}
      onSubmit={(values) => {
        if (onFilter) {
          onFilter(values);
        }
      }}
    >
      <FilterForm submitRef={submitRef} />
    </Formik>
  );
};

export default FilterSection;
