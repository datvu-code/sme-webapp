import React, { memo } from "react";
import CountOrder from "../../components/CountOrder";
import { STATUS_ORDER } from "../../utils/contants";
import _ from "lodash";
import { useIntl } from 'react-intl';
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import { Tab } from "@/ui/common";
import { RadioButtonGroup } from "@/ui/common/RadioButtonGroup";
const TabLink = memo(({
  setIds,
  whereCondition
}) => {
  const location = useLocation();
  const history = useHistory();
  const params = queryString.parse(location.search.slice(1, 100000));
  const { formatMessage } = useIntl()
  const subStatus = STATUS_ORDER.find(item => item?.value?.includes(params?.status))?.sub || []

  const currentSubStatusValue = subStatus?.some((s) => s.value === params.status)
    ? params.status
    : null;

  const tabs = [
    {
      value: 'all',
      label: formatMessage({ defaultMessage: 'Tất cả' }),
      isActive: () => !params.status,
      onClick: () => {
        setIds([]);
        history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, status: '' })}`);
      },
    },
    ...STATUS_ORDER.map((_tab, index) => {
      const { title, value } = _tab;
      const isActive = !!params?.status ? value?.includes(params?.status) : false;

      return {
        value: Array.isArray(value) ? value[0] : value,
        label: (
          <span className="d-flex align-items-center">
            {title}
            <span style={{ marginLeft: "5px", fontSize: 14 }}>
              {"("}
              <TempCountOrder
                searchTypes={{
                  ...whereCondition,
                  is_connected: 1,
                  status: Array.isArray(value) ? value : [value],
                }}
              />
              {")"}
            </span>
          </span>
        ),
        isActive: () => isActive,
        onClick: () => {
          setIds([]);
          history.push(`${location.pathname}?${queryString.stringify({
            ...params,
            page: 1,
            status: Array.isArray(value) ? value[0] : value,
          })}`);
        },
      };
    }),
  ];
  return (
    <>
      <div className="d-flex w-100 mt-3">
        <div style={{ flex: 1 }}>
          <Tab tabs={tabs} />
        </div>
      </div>
      {subStatus?.length > 0 && (
        <div className="py-2" >
          <RadioButtonGroup
            name="return-order-sub-status"
            options={subStatus.map((sub_status) => ({
              value: sub_status.value,
              label: (
                <span className="tw-flex tw-items-center">
                  {sub_status?.title}
                  <span className="tw-ml-2 tw-text-sm">
                    {"("}
                    <TempCountOrder
                      searchTypes={{
                        ...whereCondition,
                        status: [sub_status.value],
                      }}
                    />
                    {")"}
                  </span>
                </span>
              ),
            }))}
            value={currentSubStatusValue}
            onChange={(value) => {
              setIds([]);
              history.push(
                `${location.pathname}?${queryString.stringify({
                  ...params,
                  page: 1,
                  status: value,
                })}`
              );
            }}
            gap="20px"
          />
        </div>
      )}
    </>
  );
});

const TempCountOrder = memo(({ searchTypes }) => {
  return (
    <CountOrder searchTypes={searchTypes} />
  )
}, (prevProps, nextProps) => {
  return JSON.stringify(prevProps.searchTypes).localeCompare(JSON.stringify(nextProps.searchTypes)) === 0
})
export default TabLink;