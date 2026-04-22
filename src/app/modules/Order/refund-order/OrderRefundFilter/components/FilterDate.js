import dayjs from "dayjs";
import React, { useCallback } from "react";
import { memo } from "react";
import { useIntl } from "react-intl";
import DateRangePicker from "rsuite/DateRangePicker";
import queryString from "querystring";
import { useHistory, useLocation } from "react-router-dom";
import _ from "lodash";
import { SEARCH_DATE_OPTIONS } from "../../utils/contants";
import { ReSelectStandalone } from "@/ui/common";

const FilterDate = memo(({ dataChannelStores, setCurrentDateRangeTime, currentDateRangeTime }) => {
  const location = useLocation();
  const history = useHistory();
  const params = queryString.parse(location.search.slice(1, 100000));
  const { formatMessage } = useIntl();
  const { currentChannels, channelsActive, currentStores, optionsStores, loadingStore } = dataChannelStores || {};

  const disabledFutureDate = useCallback((date) => {
    if (params?.search_type_date === 'dispute_deadline' || params?.search_type_date === 'returned_time') {
      const fromDate = dayjs().startOf('day').add(-90, 'day').unix();
      const unixDate = dayjs(date).unix();
      return unixDate < fromDate;
    }
    const unixDate = dayjs(date).unix();
    const fromDate = dayjs().startOf('day').add(-90, 'day').unix();
    const toDate = !!params?.is_old_order
      ? dayjs().endOf('day').add(-89, 'day').unix()
      : dayjs().endOf("day").add(1, 'day').unix();
    return !!params?.is_old_order
      ? unixDate > toDate
      : (unixDate < fromDate || unixDate > toDate);
  }, [params?.is_old_order, params?.search_type_date]);

  const valueTimeType = _.find(SEARCH_DATE_OPTIONS, (opt) => opt?.value === params?.search_type_date) || SEARCH_DATE_OPTIONS[0];

  return (
    <div className="tw-my-2 tw-mt-7">
      <div className="row">
        <div className="col-3 mr-0 pr-0">
          <ReSelectStandalone
            options={SEARCH_DATE_OPTIONS}
            isFilter
            className="w-100 custom-select-order tw-rounded-r-none"
            style={{ padding: 0, marginBottom: 0 }}
            value={valueTimeType}
            onChange={(value) => {
              if (value) {
                history.push(`/orders/refund-order?${queryString.stringify({
                  ...params,
                  page: 1,
                  search_type_date: value.value,
                })}`);
              }
            }}
            formatOptionLabel={(option) => <div>{option?.label}</div>}
          />
        </div>
        <div className="col-3 ml-0 pl-0 tw-pr-2">
          <DateRangePicker
            style={{ float: "right", width: "100%" }}
            character={" - "}
            className="custome__style__input__date"
            disabledDate={disabledFutureDate}
            format={"HH:mm dd/MM/yyyy"}
            value={currentDateRangeTime}
            placeholder={"hh:mm dd/mm/yyyy - hh:mm dd/mm/yyyy"}
            placement={"bottomEnd"}
            onChange={(values) => {
              setCurrentDateRangeTime(values);
              if (values) {
                const [gtCreateTime, ltCreateTime] = [dayjs(values[0]).unix(), dayjs(values[1]).unix()];
                const rangeTimeConvert = [gtCreateTime, ltCreateTime].map((r) => new Date(r * 1000));
                setCurrentDateRangeTime(rangeTimeConvert);
                history.push(`${location.pathname}?${queryString.stringify({
                  ...params,
                  page: 1,
                  gt_orderAt: gtCreateTime,
                  lt_orderAt: ltCreateTime,
                })}`);
              } else {
                history.push(`${location.pathname}?${queryString.stringify(
                  _.omit({ ...params, page: 1 }, ["gt_orderAt", "lt_orderAt"])
                )}`);
              }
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
        </div>
        <div className="col-3 tw-px-2" style={{ zIndex: 95 }}>
          <div className="d-flex align-items-center">
            <ReSelectStandalone
              options={channelsActive || []}
              className="w-100 select-report-custom"
              placeholder={formatMessage({ defaultMessage: "Chọn sàn" })}
              isClearable
              isMulti
              value={currentChannels || null}
              isLoading={loadingStore}
              onChange={(values) => {
                const channelsPush = values?.length > 0 ? _.map(values, "value")?.join(",") : undefined;
                history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, channel: channelsPush, stores: "" })}`);
              }}
              formatOptionLabel={(option) => (
                <div className="d-flex align-items-center">
                  {option?.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                  <span>{option?.label}</span>
                </div>
              )}
            />
          </div>
        </div>
        <div className="col-3 tw-px-2" style={{ zIndex: 95 }}>
          <div className="d-flex align-items-center">
            <ReSelectStandalone
              options={optionsStores || []}
              className="w-100 select-report-custom"
              placeholder={formatMessage({ defaultMessage: "Chọn gian hàng" })}
              isClearable
              isMulti
              value={currentStores || null}
              isLoading={loadingStore}
              onChange={(values) => {
                const stores = values?.length > 0 ? _.map(values, "value")?.join(",") : undefined;
                history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, stores })}`.replaceAll("%2C", ","));
              }}
              formatOptionLabel={(option) => (
                <div className="d-flex align-items-center">
                  {option?.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                  <span>{option?.label}</span>
                </div>
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
});

export default FilterDate;
