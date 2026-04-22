import React, { useMemo } from "react";
import { useLocation, useHistory } from "react-router-dom";
import queryString from "querystring";
import {
  SEARCH_TYPE_OPTIONS_RULE,
  STATUS_OPTIONS,
} from "../../constants/AdsRuleConstant";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useIntl } from "react-intl";
import styles from "../../styles/AdsListRule.module.css";
import { ADS_ROUTES } from "../../../../../../_metronic/layout/components/aside/routes";
import useListRule from '../../hooks/useListRule';
import AuthorizationWrapper from "../../../../../../components/AuthorizationWrapper";
import { Button, Input, ReSelectStandalone } from "../../../../../../ui/common";
import Card from "../../../../../../ui/common/Card";

const FilterSection = () => {
  const { formatMessage } = useIntl();
  const location = useLocation();
  const history = useHistory();
  const params = queryString.parse(location.search.slice(1, 100000));
  const qParam = params?.q || "";

  const statusParam = useMemo(() => {
    if (params?.status == undefined || params?.status == "") {
      return "";
    }
    return Number(params.status);
  }, [params?.status]);

  const [search, setSearch] = React.useState(qParam);

  const optionsSearch = useMemo(() => {
    return SEARCH_TYPE_OPTIONS_RULE;
  }, []);

  const selectedStatus = useMemo(() => {
    return (
      STATUS_OPTIONS.find((opt) => opt.value === statusParam) ||
      STATUS_OPTIONS[0]
    );
  }, [statusParam]);
  const { listAdvertisers } = useListRule();

  const advertiserIdsParam = useMemo(() => {
    if (!params?.advertiser_ids) return [];
    // Nếu là string, parse thành array
    if (typeof params.advertiser_ids == 'string') {
      return params.advertiser_ids.split(',').map(id => Number(id.trim())).filter(id => !isNaN(id));
    }
    // Nếu là array, parse từng phần tử
    if (Array.isArray(params.advertiser_ids)) {
      return params.advertiser_ids.map(id => Number(id)).filter(id => !isNaN(id));
    }
    return [];
  }, [params?.advertiser_ids]);

  const advertiserOptions = useMemo(() => {
    return listAdvertisers.map(advertiser => ({
      label: advertiser.name,
      value: advertiser.id,
    }));
  }, [listAdvertisers]);

  const selectedAdvertisers = useMemo(() => {
    if (advertiserIdsParam.length > 0) {
      return advertiserOptions.filter(opt => advertiserIdsParam.includes(opt.value));
    }
    return [];
  }, [advertiserIdsParam, advertiserOptions]);

  return (
    <Card className="tw-mb-4">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
        {/* Search */}
        <div className="tw-flex-1 tw-h-fit">
          <OverlayTrigger
            overlay={<Tooltip>{formatMessage({
              defaultMessage:
                "Tìm kiếm theo tên quy tắc, tên chiến dịch hoặc id chiến dịch",
            })}</Tooltip>}
          >
            <Input
              type="text"
              leftIcon={<i className="flaticon2-search-1 icon-md"></i>}
              placeholder={formatMessage({
                defaultMessage:
                  "Tìm kiếm theo tên quy tắc, tên chiến dịch hoặc id chiến dịch",
              })}
              onBlur={(e) => {
                history.push(
                  `${location.pathname}?${queryString.stringify({
                    ...params,
                    page: 1,
                    q: e.target.value,
                  })}`
                );
              }}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.keyCode == 13) {
                  history.push(
                    `${location.pathname}?${queryString.stringify({
                      ...params,
                      page: 1,
                      q: e.target.value,
                    })}`
                  );
                }
              }}
            />
          </OverlayTrigger>
        </div>

        {/* Select Search Store */}
        <div className="tw-flex tw-items-center tw-gap-2">
          <span className="text-muted">
            {formatMessage({ defaultMessage: "Tài khoản quảng cáo" })}
          </span>
          <ReSelectStandalone
            options={advertiserOptions}
            style={{ borderRadius: 0 }}
            isClearable
            isMulti
            value={selectedAdvertisers}
            placeholder={formatMessage({ defaultMessage: 'Chọn tài khoản quảng cáo' })}
            onChange={(selectedOptions) => {
              if (!selectedOptions || selectedOptions.length == 0) {
                const newParams = { ...params, page: 1 };
                delete newParams.advertiser_ids;
                history.push(`${location.pathname}?${queryString.stringify(newParams)}`);
                return;
              }

              const ids = selectedOptions.map(opt => opt.value);
              history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, advertiser_ids: ids.join(',') })}`);
            }}
          />
        </div>

        {/* Select Campaign Status */}
        <div className="tw-flex tw-items-center tw-gap-2">
          <span className="text-muted">{formatMessage({ defaultMessage: "Trạng thái quy tắc" })}</span>
          <ReSelectStandalone
            options={STATUS_OPTIONS}
            value={selectedStatus}
            onChange={(value) => {
              history.push(
                `${location.pathname}?${queryString.stringify({
                  ...params,
                  page: 1,
                  status: value.value,
                })}`
              );
            }}
          />
        </div>
      </div>
    </Card>
  );
};

export default FilterSection;
