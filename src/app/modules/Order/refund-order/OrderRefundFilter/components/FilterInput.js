import React, { useMemo, useEffect } from "react";
import { useCallback } from "react";
import { useState } from "react";
import DrawerModal from "../../../../../../components/DrawerModal";
import { useDidUpdate } from "../../../../../../hooks/useDidUpdate";
import OrderReturnFilterDrawer from "../../OrderReturnFilterDrawer";
import { memo } from "react";
import { useIntl } from 'react-intl';
import queryString from 'querystring';
import _ from "lodash";
import { useHistory, useLocation } from "react-router-dom";
import { RETURN_PROCESS_STATUS } from "../../../OrderUIHelpers";
import { ReSelectStandalone } from "@/ui/common";
import Button from "@/ui/common/Button";
const FilterInput = memo(({
  dataWarehouse,
  whereCondition,
}) => {
  const { formatMessage } = useIntl()
  const location = useLocation();
  const history = useHistory();
  const params = queryString.parse(location.search.slice(1, 100000));
  const [searchValue, setSearchValue] = useState(params?.q || '');

  useMemo(() => {
    setSearchValue(params?.q || '');
  }, [params?.q]);

  const optionsSearch = [
    {
      value: "ref_return_id",
      label: formatMessage({ defaultMessage: "Mã trả hàng" }),
    },
    {
      value: "ref_order_id",
      label: formatMessage({ defaultMessage: "Mã đơn hàng" }),
    },
    {
      value: "tracking_number",
      label: formatMessage({ defaultMessage: "Mã vận đơn trả hàng" }),
    },
    {
      value: "sku",
      label: formatMessage({ defaultMessage: "SKU hàng hoá sàn" }),
    },
    {
      value: "product_name",
      label: formatMessage({ defaultMessage: "Tên sản phẩm" }),
    },
    {
      value: "shipping_tracking_number",
      label: formatMessage({ defaultMessage: "Mã vận đơn - ĐVVC" }),
    },
  ];


  const [isOpenDrawer, setOpenDrawer] = useState(false);
  const [refType, setRefType] = useState(params?.search_type || "ref_return_id");
  const onToggleDrawer = useCallback(() => setOpenDrawer((prev) => !prev), []);

  useEffect(() => {
    setRefType(params?.search_type || "ref_return_id");
  }, [params?.search_type]);

  useDidUpdate(() => {
    if (searchValue) {
      history.push(`${location.pathname}?${queryString.stringify({ ...params, search_type: refType })}`);
    }
  }, [refType]);


  return (
    <>
      <DrawerModal
        open={isOpenDrawer}
        onClose={onToggleDrawer}
        direction="right"
        size={500}
        enableOverlay={true}
      >
        <OrderReturnFilterDrawer dataWarehouse={dataWarehouse} whereCondition={whereCondition} onToggleDrawer={onToggleDrawer} isOpenDrawer={isOpenDrawer} />
      </DrawerModal>

      <div className="row">
        <div className="col-3 pr-0" style={{ zIndex: 91 }}>
          <ReSelectStandalone
            isFilter
            options={optionsSearch}
            className="w-100 custom-select-order tw-w-full"
            style={{ borderRadius: 0, marginBottom: 0 }}
            value={optionsSearch.find((op) => op.value === refType) || null}
            onChange={(value) => {
              if (value) setRefType(value.value);
            }}
            formatOptionLabel={(option) => <div>{option.label}</div>}
          />
        </div>
        <div className="col-3 input-icon pl-0 tw-pr-2" style={{ height: "fit-content" }}>
          <input
            type="text"
            aria-label="Tìm kiếm"
            className="form-control"
            placeholder={formatMessage({ defaultMessage: "Tìm đơn hàng" })}
            style={{ height: 33, borderRadius: 0, paddingLeft: "50px" }}
            value={searchValue}
            onBlur={() => {
              history.push(`${location.pathname}?${queryString.stringify({ ...params, q: searchValue, search_type: refType })}`);
            }}
            onKeyDown={(e) => {
              if (e.keyCode === 13) {
                history.push(`${location.pathname}?${queryString.stringify({ ...params, q: searchValue, search_type: refType })}`);
              }
            }}
            onChange={(e) => setSearchValue(e.target.value)}
          />
          <span>
            <i className="flaticon2-search-1 icon-md ml-6"></i>
          </span>
        </div>
        <div className="col-3 tw-px-2" style={{ zIndex: 91 }}>
          <ReSelectStandalone
            placeholder={formatMessage({ defaultMessage: "Chọn trạng thái trở về" })}
            isClearable
            value={RETURN_PROCESS_STATUS.find((x) => x.value === params?.process_status) || null}
            options={RETURN_PROCESS_STATUS}
            onChange={(value) => {
              history.push(`${location.pathname}?${queryString.stringify(_.omit({
                ...params,
                process_status: value?.value ?? undefined,
              }, ['payments']))}`);
            }}
            formatOptionLabel={(option) => <div>{option.label}</div>}
            style={{ marginBottom: 0 }}
          />
        </div>
        <div className="col-3 tw-px-2">
          <Button
            variant="secondary"
            className="tw-w-1/2"
            leftIcon={
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "rgb(64, 70, 77)" }}>
                <path d="M14 17H5"></path>
                <path d="M19 7h-9"></path>
                <circle cx="17" cy="17" r="3"></circle>
                <circle cx="7" cy="7" r="3"></circle>
              </svg>
            }
            onClick={(e) => {
              e.preventDefault();
              onToggleDrawer();
            }}
          >
            {formatMessage({ defaultMessage: "Lọc nâng cao" })}
          </Button>
        </div>
      </div>
    </>
  );
});

export default FilterInput;