import React from "react";
import { useHistory, useLocation } from "react-router-dom";
import { TAB_STATUS } from "./utils/contants";
import Tab from "@/ui/common/Tab";

const OrderRefundTabs = () => {
  const history = useHistory();
  const location = useLocation();
  const pathname = location.pathname;

  const tabs = TAB_STATUS.map((_status) => ({
    label: _status.title,
    value: _status.key,
    isActive: () => pathname === _status.key,
    onClick: () => {
      history.push(_status.key);
    },
  }));

  return (
    <div className="d-flex w-100" style={{ zIndex: 1, marginBottom: 0 }}>
      <Tab size="large" tabs={tabs} />
    </div>
  );
};

export default OrderRefundTabs;
