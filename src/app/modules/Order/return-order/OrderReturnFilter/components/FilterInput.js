import React, { useMemo } from "react";
import { useCallback } from "react";
import { useState } from "react";
import DrawerModal from "../../../../../../components/DrawerModal";
import { useDidUpdate } from "../../../../../../hooks/useDidUpdate";
import OrderReturnFilterDrawer from "../../OrderReturnFilterDrawer";
import { memo } from "react";
import { useIntl } from 'react-intl';
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import { ReSelectStandalone } from "@/ui/common";
import { Button } from "@/ui/common";
const FilterInput = memo(({ }) => {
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
  const [refType, setRefType] = useState("ref_return_id");
  const onToggleDrawer = useCallback(() => setOpenDrawer((prev) => !prev), [
    setOpenDrawer,
  ]);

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
        <OrderReturnFilterDrawer
          onToggleDrawer={onToggleDrawer} isOpenDrawer={isOpenDrawer}
        />
      </DrawerModal>

      <div className="form-group row my-4">
        <div className="col-2 pr-0" style={{ zIndex: 90 }}>
          <ReSelectStandalone
            isFilter
            options={optionsSearch}
            style={{ width: "100%", height: "32px" }}
            value={optionsSearch.find((_op) => _op.value == refType)}
            onChange={(value) => {
              setRefType(value.value);
              if (!!value) {
                setRefType(value.value);
              }
            }}
            formatOptionLabel={(option, labelMeta) => {
              return <div>{option.label}</div>;
            }}
          />
        </div>
        <div
          className="col-4 input-icon pl-0"
          style={{ height: "fit-content" }}
        >
          <input
            type="text"
            className="form-control"
            placeholder={formatMessage({ defaultMessage: "Tìm đơn hàng" })}
            style={{
              height: 32,
              borderRadius: 0,
              paddingLeft: "50px",
              borderTopRightRadius: 4,
              borderBottomRightRadius: 4,
            }}
            value={searchValue}
            onBlur={(e) => {
              history.push(`${location.pathname}?${queryString.stringify({ ...params, q: searchValue, search_type: refType })}`);
            }}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.keyCode == 13) {
                history.push(`${location.pathname}?${queryString.stringify({ ...params, q: searchValue, search_type: refType })}`);
              }
            }}
          />
          <span>
            <i className="flaticon2-search-1 icon-md ml-6"></i>
          </span>
        </div>
        <div className="col-3">
          <Button
            variant="secondary"
            className="tw-justify-between tw-px-4 tw-text-base"
            onClick={onToggleDrawer}
          >
            <span className="tw-flex tw-items-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-settings2-icon lucide-settings-2 tw-mr-2">
                <path d="M14 17H5" />
                <path d="M19 7h-9" />
                <circle cx="17" cy="17" r="3" />
                <circle cx="7" cy="7" r="3" />
              </svg>
              <span className="tw-text-base">{formatMessage({ defaultMessage: "Lọc nâng cao" })}</span>
            </span>
          </Button>
        </div>
      </div>
    </>
  );
});

export default FilterInput;