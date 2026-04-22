import React, { memo } from "react";
import { useIntl } from 'react-intl';
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import { STATUS_RETURN_ORDER_MANUAL } from "../../utils/contants";
import { Tab } from "@/ui/common";

const TabLinkSourceManual = memo(({
  setIds,
  aggregate,
  refetchOrderAggregate
}) => {
  const location = useLocation();
  const history = useHistory();
  const params = queryString.parse(location.search.slice(1, 100000));
  const { formatMessage } = useIntl();

  const tabs = [
    {
      value: 'all',
      label: formatMessage({ defaultMessage: 'Tất cả' }),
      isActive: () => !params.status && !params.has_logistic_provider_error,
      onClick: () => {
        setIds([]);
        history.push(`${location.pathname}?${queryString.stringify({ page: 1, source: 'manual' })}`);
        refetchOrderAggregate();
      },
    },
    ...STATUS_RETURN_ORDER_MANUAL.map((_tab) => {
      const { title, value } = _tab;
      const isActive = value === params.status && !params.has_logistic_provider_error;
      return {
        value,
        label: (
          <span className="d-flex align-items-center">
            {title}
            <span style={{ marginLeft: "5px", fontSize: 14 }}>
              {"("}
              {aggregate?.[`total_${value?.toLowerCase()}`] || 0}
              {")"}
            </span>
          </span>
        ),
        isActive: () => isActive,
        onClick: () => {
          setIds([]);
          history.push(`${location.pathname}?${queryString.stringify({ page: 1, status: value, source: 'manual' })}`);
          refetchOrderAggregate();
        },
      };
    }),
    {
      value: 'logistic_error',
      label: (
        <span className="d-flex align-items-center">
          {formatMessage({ defaultMessage: 'Lỗi ĐVVC' })}
          <span style={{ marginLeft: "5px", fontSize: 14 }}>
            {"("}
            {aggregate?.total_logistic_error || 0}
            {")"}
          </span>
        </span>
      ),
      isActive: () => !!params.has_logistic_provider_error,
      onClick: () => {
        setIds([]);
        history.push(`${location.pathname}?${queryString.stringify({ page: 1, has_logistic_provider_error: 1, source: 'manual' })}`);
        refetchOrderAggregate();
      },
    },
  ];

  return (
    <div className="tw-flex tw-w-full tw-mt-3">
      <div className="tw-flex-1">
        <Tab tabs={tabs} />
      </div>
    </div>
  );
});

export default TabLinkSourceManual;