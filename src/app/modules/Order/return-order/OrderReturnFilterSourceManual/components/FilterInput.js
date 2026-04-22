import React, { useMemo, useState, useCallback } from "react";
import DrawerModal from "../../../../../../components/DrawerModal";
import { useDidUpdate } from "../../../../../../hooks/useDidUpdate";
import OrderReturnFilterDrawer from "../../OrderReturnFilterDrawer";
import { memo } from "react";
import { useIntl } from 'react-intl';
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import { PROCESS_STATUS, REFUND_STATUS } from "../../order/order-returned-helper";
import { Button, Input, ReSelectStandalone } from "@/ui/common";
import _ from "lodash";
import { Tooltip as CommonTooltip } from "@/ui/common";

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

  const optionRefundStatus = [
    {
      value: REFUND_STATUS.WAITING_REFUND,
      label: formatMessage({ defaultMessage: "Chưa hoàn tiền" }),
    },
    {
      value: REFUND_STATUS.REFUND_PAID,
      label: formatMessage({ defaultMessage: "Đã hoàn tiền" }),
    },
  ];

  const optionReturnStatus = [
    {
      value: PROCESS_STATUS.returning,
      label: formatMessage({ defaultMessage: "Đang trở về" }),
    },
    {
      value: PROCESS_STATUS.returned_logistic,
      label: formatMessage({ defaultMessage: "ĐVVC đã giao - chưa xử lý" }),
    },
    {
      value: PROCESS_STATUS.processed,
      label: formatMessage({ defaultMessage: "Đã xử lý" }),
    },
    {
      value: PROCESS_STATUS.returned_wh,
      label: formatMessage({ defaultMessage: "Kho đã nhận-chưa xử lý" }),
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
            className="tw-w-full"
            style={{ borderRadius: 0 }}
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
          <Input
            type="text"
            leftIcon={<i className="flaticon2-search-1 icon-md"></i>}
            placeholder={formatMessage({ defaultMessage: "Tìm đơn hàng" })}
            value={searchValue}
            style={{
              borderRadius: 0,
              borderTopRightRadius: 4,
              borderBottomRightRadius: 4,
            }}
            onBlur={(e) => {
              history.push(`${location.pathname}?${queryString.stringify({ ...params, q: searchValue, search_type: refType })}`);
            }}
            onKeyDown={(e) => {
              if (e.keyCode == 13) {
                history.push(`${location.pathname}?${queryString.stringify({ ...params, q: searchValue, search_type: refType })}`);
              }
            }}
            onChange={(e) => setSearchValue(e.target.value)}
          />
        </div>
        <div className='col-3' style={{ zIndex: 90 }}>
          <div className='d-flex align-items-center'>
            <ReSelectStandalone
              options={optionRefundStatus}
              className="tw-w-full"
              placeholder={formatMessage({ defaultMessage: 'Chọn trạng thái xử lý hoàn tiền' })}
              isClearable
              isMulti
              value={optionRefundStatus?.filter((_op) => params?.refund_status?.split(',').includes(_op.value))}
              onChange={values => {
                const refundStatus = values?.length > 0 ? _.map(values, 'value')?.join(',') : undefined;
                history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, refund_status: refundStatus })}`.replaceAll('%2C', '\,'));
              }}
              formatOptionLabel={(option, labelMeta) => {
                return <div>
                  {option.label}
                </div>
              }}
              hideBottom
            />
          </div>
        </div>
        <div className="col-3" style={{ zIndex: 90 }}>
          <div className="tw-flex tw-flex-col tw-w-full tw-gap-2">
            <ReSelectStandalone
              options={optionReturnStatus}
              className="tw-w-full"
              placeholder={formatMessage({ defaultMessage: 'Chọn trạng thái trở về' })}
              isClearable
              isMulti
              value={optionReturnStatus?.filter((_op) => params?.process_status?.split(',').includes(_op.value))}
              onChange={values => {
                const processStatus = values?.length > 0 ? _.map(values, 'value')?.join(',') : undefined;
                history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1, process_status: processStatus })}`.replaceAll('%2C', '\,'));
              }}
              formatOptionLabel={(option, labelMeta) => {
                return <div>
                  {option.label}
                </div>
              }}
              hideBottom
            />

          </div>
        </div>
        <div className="tw-flex tw-justify-start col-3 mt-4">
          <Button variant="secondary" className="tw-flex tw-items-center tw-text-base" onClick={onToggleDrawer}>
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