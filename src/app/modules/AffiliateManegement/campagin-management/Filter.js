import React, { memo, useMemo, useState, useEffect } from "react";
import DateRangePicker from "rsuite/DateRangePicker";
import dayjs from "dayjs";
import _ from "lodash";
import queryString from "querystring";
import { useHistory, useLocation } from "react-router-dom";
import { FormattedMessage, useIntl } from "react-intl";
import Select from "react-select";
import makeAnimated from "react-select/animated";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import "react-loading-skeleton/dist/skeleton.css";
const Filter = ({
  valueRangeTime,
  setValueRangeTime,
  dataFilterStoreChannel,
}) => {
  const location = useLocation();
  const history = useHistory();
  const { formatMessage } = useIntl();
  const animatedComponents = makeAnimated();
  const params = queryString.parse(location.search.slice(1, 100000));
  const [search, setSearch] = useState(params?.q || "");

  useEffect(() => {
    setSearch(params.q);
  }, [params.q]);

  useEffect(() => {
    if (!params?.gt || !params?.lt) setValueRangeTime([]);
  }, [params?.gt, params?.lt]);

  const {
    channelsActive,
    currentChannel,
    currentStore,
    optionsStores,
    loadingStore,
  } = dataFilterStoreChannel || {};

  const handleDateChange = (values) => {
    let queryParams = {};
    setValueRangeTime(values);

    if (values) {
      const [gtCreateTime, ltCreateTime] = [
        dayjs(values[0])
          .startOf("day")
          .unix(),
        dayjs(values[1])
          .endOf("day")
          .unix(),
      ];

      queryParams = _.omit(
        {
          ...params,
          page: 1,
          gt: gtCreateTime,
          lt: ltCreateTime,
        },
        []
      );

      const rangeTimeConvert = [gtCreateTime, ltCreateTime].map(
        (timestamp) => new Date(timestamp * 1000)
      );

      setValueRangeTime(rangeTimeConvert);
    } else {
      queryParams = _.omit({ ...params, page: 1 }, ["gt", "lt"]);
    }

    history.push(
      `/affiliate/campagin-management?${queryString.stringify(queryParams)}`
    );
  };

  const handleSearch = (value) => {
    const query = {
      ...params,
      page: 1,
      q: value,
    };
    history.push(`/affiliate/campagin-management?${queryString.stringify(query)}`);
  };

  return (
    <div className="mb-4 relative">
      <div className="row mb-4">
        <div className="col-6">
          <DateRangePicker
            style={{ float: "right", width: "100%", borderRadius: "4px" }}
            character={" - "}
            className="custome__style__input__date"
            format={"dd/MM/yyyy HH:mm"}
            value={valueRangeTime}
            placeholder={"Chọn khoảng thời gian"}
            placement={"bottomEnd"}
            onChange={handleDateChange}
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
        <div className="col-3">
          <Select
            options={channelsActive}
            value={currentChannel}
            className="select-report-custom w-100"
            placeholder={formatMessage({ defaultMessage: "Chọn sàn" })}
            components={animatedComponents}
            isClearable
            styles={{
              container: (styles) => ({
                ...styles,
                zIndex: 9,
              }),
            }}
            onChange={(value) => {
              const channel = value ? value.id : undefined;
              const newParams = _.omit({ ...params, page: 1, channel }, [
                "store",
              ]);
              history.push(`/affiliate/campagin-management?${queryString.stringify(newParams)}`);
            }}
            formatOptionLabel={(option) => {
              return (
                <div>
                  {!!option.logo && (
                    <img
                      src={option.logo}
                      style={{
                        width: 15,
                        height: 15,
                        marginRight: 4,
                      }}
                    />
                  )}
                  {option.label}
                </div>
              );
            }}
          />
        </div>
        <div className="col-3" style={{ zIndex: 5 }}>
          <Select
            options={optionsStores}
            className="select-report-custom w-100"
            value={currentStore}
            isLoading={loadingStore}
            placeholder={formatMessage({ defaultMessage: "Chọn gian hàng" })}
            components={animatedComponents}
            isClearable
            onChange={(value) => {
              const store = value ? value.value : undefined;
              history.push(
                `/affiliate/campagin-management?${queryString.stringify({
                  ...params,
                  page: 1,
                  store: store,
                })}`
              );
            }}
            formatOptionLabel={(option) => {
              return (
                <div>
                  {!!option.logo && (
                    <img
                      src={option.logo}
                      style={{
                        width: 15,
                        height: 15,
                        marginRight: 4,
                      }}
                    />
                  )}
                  {option.label}
                </div>
              );
            }}
          />
        </div>
      </div>
      <div className="row">
        <div className="col-6">
          <div className="input-icon pl-0" style={{ marginTop: "auto" }}>
            <input
              type="text"
              className="form-control"
              placeholder={formatMessage({
                defaultMessage: "Tìm chiến dịch affiliate",
              })}
              style={{
                height: 37,
                borderRadius: 0,
                paddingLeft: "50px",
                borderRadius: "4px",
              }}
              onBlur={(e) => handleSearch(e.target.value)}
              value={search || ""}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.keyCode === 13) handleSearch(e.target.value);
              }}
            />
            <span>
              <i className="flaticon2-search-1 icon-md ml-6"></i>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Filter;
