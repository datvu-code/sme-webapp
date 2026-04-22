import React, { forwardRef, useImperativeHandle, useRef } from "react";
import Select from "react-select";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { useIntl } from "react-intl";
import { CREATION_METHODS, OPTIONS_SELECT, PROVIDER_WH } from "../constants";
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { Field } from "formik";
import { RadioGroup } from "../../../../../_metronic/_partials/controls/forms/RadioGroup";
import useScanDetection from "../../../../../hooks/useScanDetection";
import { useToasts } from "react-toast-notifications";
const InfoProcess = (
  { loadingScan, refetchScan, values, state, updateState, dataWarehouse },
  ref
) => {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();
  const inputRefOrder = useRef();
  const MAX_SCAN_ORDER = 200
  useImperativeHandle(ref, () => ({
    clearValue() {
      inputRefOrder.current.value = "";
    },
  }));

  const warehouses = dataWarehouse?.smeWarehouse?.data;
  const OPTIONS_SELECT_WAREHOUSE = warehouses?.map((__warehouse) => {
    return {
      value: __warehouse?.id,
      label: __warehouse?.name,
      default: __warehouse?.is_default,
      isProviderWh: __warehouse?.fulfillment_by == PROVIDER_WH // Xử lý đơn trả hàng > Đơn hoàn > action xử lý hàng loạt để đi vào màn này
    };
  });

  const placeholderInputScan = `Quét hoặc nhập mã`;

  const handleScan = (e) => {
    if (e.keyCode == 13) {
      if (!inputRefOrder.current.value) return;
      if (state.dataScaned.length == MAX_SCAN_ORDER) {
        inputRefOrder.current.value = "";
        addToast(
          formatMessage({ defaultMessage: "Hiện tại, hệ thống chỉ xử lý 200 đơn/lần, vui lòng thêm đơn hoàn mới tại lượt xử lý kế tiếp" }),
          { appearance: "error" }
        );
        return;
      }

      if (inputRefOrder.current.value == state.scanInputValue) {
        refetchScan();
        return;
      }
      updateState({ scanInputValue: inputRefOrder.current.value });
      inputRefOrder.current.value = "";
    }
  };

  useScanDetection({
    onComplete: async (value) => {
      if (document?.activeElement != inputRefOrder?.current) return;

      if (state.dataScaned.length == MAX_SCAN_ORDER) {
        inputRefOrder.current.value = "";
        addToast(
          formatMessage({ defaultMessage: "Hiện tại, hệ thống chỉ xử lý 200 đơn/lần, vui lòng thêm đơn hoàn mới tại lượt xử lý kế tiếp" }),
          { appearance: "error" }
        );
        return;
      }
      if (!value) return;
      if (value == state.scanInputValue) {
        refetchScan();
        return;
      }
      updateState({ scanInputValue: value });
      inputRefOrder.current.value = "";
    },
  });
  return (<>
    <div className="d-flex align-items-center py-2 px-4 my-4" style={{ backgroundColor: '#CFF4FC', border: '1px solid #B6EFFB', borderRadius: 4 }}>
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" style={{ color: '#055160' }} className="bi bi-lightbulb mr-2" viewBox="0 0 16 16">
        <path d="M2 6a6 6 0 1 1 10.174 4.31c-.203.196-.359.4-.453.619l-.762 1.769A.5.5 0 0 1 10.5 13a.5.5 0 0 1 0 1 .5.5 0 0 1 0 1l-.224.447a1 1 0 0 1-.894.553H6.618a1 1 0 0 1-.894-.553L5.5 15a.5.5 0 0 1 0-1 .5.5 0 0 1 0-1 .5.5 0 0 1-.46-.302l-.761-1.77a1.964 1.964 0 0 0-.453-.618A5.984 5.984 0 0 1 2 6zm6-5a5 5 0 0 0-3.479 8.592c.263.254.514.564.676.941L5.83 12h4.342l.632-1.467c.162-.377.413-.687.676-.941A5 5 0 0 0 8 1z" />
      </svg>
      <span className="fs-14" style={{ color: '#055160' }}>
        {formatMessage({ defaultMessage: 'Có thể xử lý trả hàng đồng thời đơn hoàn và đơn huỷ bất thường.' })}
      </span>
    </div>
    <Card>
      <CardBody>
        <>
          <p
            className="text-dark mb-2"
            style={{ fontSize: "14px", fontWeight: 700 }}
          >
            {formatMessage({ defaultMessage: "Thông tin xử lý" })}
          </p>
          <div className="row d-flex align-items-center">
            <div style={{ zIndex: 41, cursor: 'not-allowed' }} className="col-5 d-flex align-items-center">
              <span
                className="col-3 col-form-label p-0"
                style={{ color: "#000000" }}
              >
                {formatMessage({ defaultMessage: "Kho nhận hàng" })}
                <span className="text-primary"> *</span>
              </span>
              <Select
                name="warehouse"
                className="w-100 custom-select-order"
                placeholder={formatMessage({ defaultMessage: "Kho mặc định" })}
                style={{ borderRadius: 0 }}
                value={OPTIONS_SELECT_WAREHOUSE?.find(
                  (__item) => __item?.value == state?.warehouse
                ) || OPTIONS_SELECT_WAREHOUSE?.find(
                  (__item) => !!__item.default
                )}
                onChange={(valueSelect) => {
                  updateState({ warehouse: valueSelect.value });
                }}
                isOptionDisabled={(option) => option.disabled}
                options={OPTIONS_SELECT_WAREHOUSE?.filter(wh => !wh?.isProviderWh)}
                formatOptionLabel={(option, labelMeta) => {
                  return <div>{option.label}</div>;
                }}
              />
            </div>
            <div className="row col-7 align-items-center">
              <div className="text-right col-6">
                <span>
                  {formatMessage({
                    defaultMessage: "Hình thức nhập kho",
                  })}
                </span>
              </div>
              <div className="col-6" style={{ marginTop: "27px" }}>
                <Field
                  name="import_form_type"
                  component={RadioGroup}
                  value={values.import_form_type}
                  curr
                  customFeedbackLabel={" "}
                  options={CREATION_METHODS}
                ></Field>
              </div>
            </div>
          </div>
        </>
        <div className="form-group row my-4">
          {/* <Select
            disabled={loadingScan}
            options={OPTIONS_SELECT}
            className="w-100 col-3 mr-0 pr-0 custom-select-order"
            style={{ borderRadius: 0 }}
            value={values_select_scan || OPTIONS_SELECT[0]}
            onChange={(valueSelect) => {
              updateState({ typeOptionScan: valueSelect.value });
            }}
            formatOptionLabel={(option, labelMeta) => {
              return <div>{formatMessage(option.label)}</div>;
            }}
          /> */}
          <div
            className="col-6"
            style={{ height: "fit-content" }}
          >
            <input
              type="text"
              aria-label="Quét"
              className="form-control placeholder_center"
              placeholder={placeholderInputScan}
              disabled={loadingScan}
              style={{
                height: 38,
                borderRadius: 0,
                fontSize: "20px"
              }}
              ref={inputRefOrder}
              onKeyUp={(e) => {
                handleScan(e);
              }}
            />
            {/* <span>
              <i className="flaticon2-search-1 icon-md ml-6"></i>
            </span> */}
          </div>
          <div className="col-2" />
          <div
            style={{ display: "flex", justifyContent: "flex-end" }}
            className="col-4 w-100"
          >
            <button
              className="btn"
              disabled={state.dataScaned.length > 0}
              onClick={() => updateState({ modalUpload: true })}
              style={{
                border: "1px solid #ff5629",
                color: "#ff5629",
              }}
            >
              <SVG
                className="mr-2"
                src={toAbsoluteUrl("/media/upload_cloud.svg")}
              ></SVG>
              {formatMessage({ defaultMessage: "Nhập file" })}
            </button>
          </div>
        </div>
      </CardBody>
    </Card>
  </>
  );
};

export default forwardRef(InfoProcess);
