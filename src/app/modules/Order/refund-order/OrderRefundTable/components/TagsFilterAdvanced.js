import React, { Fragment, useMemo } from 'react'
import { useIntl } from 'react-intl';
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import _ from 'lodash';
import { TAB_RETURN_STATUS } from '../../../return-order/utils/contants';
import { DAMAGED_STATUS, DISPUTE_STATUS, DISPUTE_STATUS_OPTIONS, NEAR_DISPUTE_DEADLINES_OPTIONS } from '../../utils/contants';
import useConditionCodeOptions from "../../hooks/useConditionCodeOptions";

const TagsFilterAdvanced = ({
  dataWarehouse
}) => {
  const { formatMessage } = useIntl()
  const location = useLocation();
  const history = useHistory();
  const params = queryString.parse(location.search.slice(1, 100000));
  const { options: conditionCodeOptions } = useConditionCodeOptions();
  const STATUS_WAREHOUSING = [
    {
      value: 0,
      label: formatMessage({ defaultMessage: "Chưa xử lý" }),
    },
    {
      value: 1,
      label: formatMessage({ defaultMessage: "Không nhập kho" }),
    },
    {
      value: 2,
      label: formatMessage({ defaultMessage: "Nhập kho một phần" }),
    },
    {
      value: 3,
      label: formatMessage({ defaultMessage: "Nhập kho toàn bộ" }),
    },
  ];

  const RETURN_TYPES = [
    {
      value: 1,
      label: formatMessage({ defaultMessage: "Sản phẩm" }),
    },
    {
      value: 2,
      label: formatMessage({ defaultMessage: "Xử lý đơn hàng" }),
    },
    {
      value: 3,
      label: formatMessage({ defaultMessage: "Đơn vị vận chuyển" }),
    },
    {
      value: 4,
      label: formatMessage({ defaultMessage: "Người mua" }),
    },
  ];

  const OPTIONS_MAP_SME = [
    {
      value: '0',
      label: formatMessage({ defaultMessage: "Kiện hàng chưa liên kết kho" }),
    },
    {
      value: '1',
      label: formatMessage({ defaultMessage: "Kiện hàng đã liên kết kho" })
    },
  ];

  const filterBlock = useMemo(() => {

    let blockReasonType = params?.reasontype?.split(",")?.map(i => +i);
    const labelReason = RETURN_TYPES?.filter(op => blockReasonType?.includes(op?.value))
    let blockImportType = params?.processed_warehouse?.split(",")?.map(i => +i);
    const labelImportType = STATUS_WAREHOUSING?.filter(op => blockImportType?.includes(op?.value))
    let blockFilterMapSme = params?.filter_map_sme
    const labelFilterMapSme = OPTIONS_MAP_SME?.find(op => op?.value == blockFilterMapSme)

    let blockWH = params?.list_warehouse_import?.split(",")?.map(i => +i);
    const labelWarehouse = dataWarehouse?.flatMap(wh => blockWH?.some(w => w == wh?.id) ? wh : [])

    let block_wh_exported = params?.list_warehouse_export?.split(",")?.map(i => +i);
    const labelWarehouseExported = dataWarehouse?.flatMap(wh => block_wh_exported?.some(w => w == wh?.id) ? wh : [])

    const source = params?.source
    const labelSource = TAB_RETURN_STATUS?.find(op => op?.value == source)?.label

    const isDamagedParam = params?.is_damaged;
    const labelDamaged = isDamagedParam !== undefined && isDamagedParam !== null && isDamagedParam !== ''
      ? DAMAGED_STATUS?.find(op => op?.value == isDamagedParam)?.label
      : null;

    const blockDisputeStatus = params?.list_dispute_status?.split(",")?.map(s => s?.trim())?.filter(Boolean);
    const labelDisputeStatus = DISPUTE_STATUS_OPTIONS?.filter(op => blockDisputeStatus?.includes(op?.value));

    const blockReasonReturn = params?.reason_return?.split(",")?.map(s => s?.trim())?.filter(Boolean);
    const labelReasonReturn = blockReasonReturn?.length > 0 ? blockReasonReturn.join(", ") : null;

    const nearDisputeDeadlinesLabel = (() => {
      const v = params?.near_dispute_deadlines;
      if (v === undefined || v === null || v === '') return null;
      const found = (NEAR_DISPUTE_DEADLINES_OPTIONS || []).find((opt) => String(opt?.value) === String(v));
      return found?.label || v;
    })();
    const blockConditionCodes = params?.list_condition_code?.split(",")?.map(s => s?.trim())?.filter(Boolean);
    const labelConditionCodes = (conditionCodeOptions || []).filter(op => blockConditionCodes?.includes(op?.value));

    return (
      <div className="d-flex flex-wrap" style={{ gap: 10 }}>
        {blockReasonType?.length > 0 && (
          <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`${formatMessage({ defaultMessage: "Lỗi do", })}: ${_.map(labelReason, "label")?.join(", ")}`}</span>
            <i className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "reasontype"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}

        {blockImportType?.length > 0 && (
          <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`${formatMessage({ defaultMessage: "Trạng thái nhập kho" })}: ${_.map(labelImportType, "label")?.join(", ")}`}</span>
            <i className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "processed_warehouse"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}

        {blockFilterMapSme && (
          <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`${formatMessage({ defaultMessage: "Trạng thái liên kết hàng hoá kho" })}: ${labelFilterMapSme?.label}`}</span>
            <i className="fas fa-times icon-md ml-4" style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "filter_map_sme") })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}

        {blockWH?.length > 0 && (
          <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`${formatMessage({ defaultMessage: "Kho nhập hàng", })}: ${_.map(labelWarehouse, "name")?.join(", ")}`}</span>
            <i className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "list_warehouse_import"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}

        {block_wh_exported?.length > 0 && (
          <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`${formatMessage({ defaultMessage: "Kho xử lý", })}: ${_.map(labelWarehouseExported, "name")?.join(", ")}`}</span>
            <i className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "list_warehouse_export"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}

        {!!source && (
          <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`${formatMessage({ defaultMessage: "Đơn hoàn", })}: `}{labelSource}</span>
            <i className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "source"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}

        {labelDamaged != null && (
          <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`${formatMessage({ defaultMessage: "Trạng thái thiệt hại" })}: `}{labelDamaged}</span>
            <i className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "is_damaged"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}

        {labelDisputeStatus?.length > 0 && (
          <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>
              {formatMessage({ defaultMessage: "Trạng thái khiếu nại" })}:{' '}
              {labelDisputeStatus.map((o, i) => (
                <Fragment key={o?.value}>{i ? ', ' : ''}{o?.label}</Fragment>
              ))}
            </span>
            <i className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "list_dispute_status"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}

        {labelReasonReturn && (
          <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`${formatMessage({ defaultMessage: "Nguyên nhân hoàn trả" })}: ${labelReasonReturn}`}</span>
            <i className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "reason_return"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}

        {nearDisputeDeadlinesLabel && (
          <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`${formatMessage({ defaultMessage: "Ưu tiên khiếu nại" })}: ${nearDisputeDeadlinesLabel}`}</span>
            <i className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "near_dispute_deadlines"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}
        {labelConditionCodes?.length > 0 && (
          <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`Trạng thái hàng hoá: ${_.map(labelConditionCodes, "label")?.join(", ")}`}</span>
            <i className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "list_condition_code"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}

      </div>
    );
  }, [location?.search, dataWarehouse, conditionCodeOptions]);
  return (
    <div className="d-flex flex-wrap tw-mt-2" style={{ gap: 10 }}>
      {filterBlock}
    </div>
  )
}

export default TagsFilterAdvanced