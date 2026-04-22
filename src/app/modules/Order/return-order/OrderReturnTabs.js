import React, { useEffect } from "react";
import { TAB_RETURN_STATUS } from './utils/contants'
import { useHistory, useLocation } from "react-router-dom";
import queryString from 'querystring';
import { Tab } from "@/ui/common";

const OrderReturnTabs = () => {
  const history = useHistory();
  const location = useLocation();
  const params = queryString.parse(location.search.slice(1, 100000));
  useEffect(() => {
    let source = params?.source || 'platform';
    if (source != params?.source) {
      setParams(source, params)
    }
  }, [params?.source]);

  const setParams = (source, params) => {
    params = { ...params, source: source }
    history.push(`${location.pathname}?${queryString.stringify(params)}`);
  }

  const tabs = TAB_RETURN_STATUS?.map((tab) => ({
    ...tab,
    isActive: () => tab?.value == (params?.source || 'platform'),
    onClick: () => setParams(tab?.value, params),
  }));

  return (
    <div
      className="tw-flex tw-w-full tw-mb-4"
      style={{ zIndex: 1 }}
    >
      <div style={{ flex: 1 }}>
        <Tab
          size="large"
          tabs={tabs}
        />
      </div>
    </div>
  );
};

export default OrderReturnTabs;