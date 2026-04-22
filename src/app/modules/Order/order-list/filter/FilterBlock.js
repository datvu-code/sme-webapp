import map from "lodash/map";
import omit from "lodash/omit";
import queryString from "querystring";
import React, { useMemo } from "react";
import { useIntl } from "react-intl";
import 'react-loading-skeleton/dist/skeleton.css';
import { useHistory, useLocation } from "react-router-dom";
import { useQuery } from "@apollo/client";
import {
    OPTIONS_AFTER_SALE_TYPE,
    OPTIONS_MAP_SME,
    OPTIONS_ORDER, OPTIONS_ORDER_TYPE,
    OPTIONS_PRINT_STATUS,
    OPTIONS_PROCESSING_DEADLINE,
    OPTIONS_SESSION_HANDOVER,
    OPTIONS_SESSION_PICKUP,
    OPTIONS_TYPE_PARCEL,
    OPTION_IS_PAID
} from "../../OrderUIHelpers";
import query_coGetPaymentMethods from "../../../../../graphql/query_coGetPaymentMethods";
import { SOURCE } from "../../source";

const FilterBlock = ({ dataTags, optionSubUsers = [] }) => {
    const location = useLocation();
    const history = useHistory();
    const { formatMessage } = useIntl();
    const params = queryString.parse(location.search.slice(1, 100000));
    const tabManual = params?.list_source == SOURCE.MANUAL;

    const { data: coGetPaymentMethods } = useQuery(query_coGetPaymentMethods, {
        fetchPolicy: 'cache-and-network'
    });
    const [blockTypeParcel, blockAfterSaleType, blockPrintStatus, blockFilterMapSme, blockSfSessionPick, blockSfSessionHandover, blockDeadlineStatus, blockDeadlineStatusRtsSlaTime, blockShippingUnit, blockPayments, blockPaymentMethods, blockOrderType, blockPreOrder, blockIsPaid] = useMemo(() => {
        let parseParamsTypeParcel = params?.type_parcel?.split(",");
        let blockTypeParcel = OPTIONS_TYPE_PARCEL?.filter((_option) => parseParamsTypeParcel?.some((param) => param == _option?.value));

        let parseParamAfterSaleType = params?.after_sale_type?.split("$");
        let blockAfterSaleType = OPTIONS_AFTER_SALE_TYPE?.filter((_option) => parseParamAfterSaleType?.some((param) => param == _option?.value));

        let parseParamsPrintStatus = params?.print_status?.split(",");
        let blockPrintStatus = OPTIONS_PRINT_STATUS?.filter((_option) =>
            parseParamsPrintStatus?.some((param) => param == _option?.value)
        );

        let parseParamsFilterMapSme = params?.filter_map_sme?.split(",");
        let blockFilterMapSme = OPTIONS_MAP_SME?.filter((_option) => parseParamsFilterMapSme?.some((param) => param == _option?.value));

        let parseParamsSfSessionPick = params?.in_session_pickup?.split(",");
        let blockSfSessionPick = OPTIONS_SESSION_PICKUP?.filter((_option) => parseParamsSfSessionPick?.some((param) => param == _option?.value));

        let parseParamsSfSessionHandover = params?.is_shipping?.split(",");
        let blockSfSessionHandover = OPTIONS_SESSION_HANDOVER?.filter((_option) => parseParamsSfSessionHandover?.some((param) => param == _option?.value));

        let parseParamsDeadlineStatus = params?.deadline_status?.split(",");
        let blockDeadlineStatus = OPTIONS_PROCESSING_DEADLINE?.filter((_option) => parseParamsDeadlineStatus?.some((param) => param == _option?.value));

        let parseParamsDeadlineStatusRtsSlaTime = params?.rts_sla_expired?.split(",");
        let blockDeadlineStatusRtsSlaTime = OPTIONS_PROCESSING_DEADLINE?.filter((_option) => parseParamsDeadlineStatusRtsSlaTime?.some((param) => param == _option?.value));

        let blockShippingUnit = params?.shipping_unit?.split("$");

        let blockPayments = params?.payments?.split(",");
        
        let blockPaymentMethods = [];
        if (params?.payment_methods && coGetPaymentMethods?.coGetPaymentMethods) {
            let paymentMethodsValues = params.payment_methods.split(",");
            blockPaymentMethods = paymentMethodsValues.map(value => {
                const parts = value.trim().split('-');
                if (parts.length === 2) {
                    const portal_id = parseInt(parts[0]);
                    const method_id = parseInt(parts[1]);
                    const method = coGetPaymentMethods.coGetPaymentMethods.find(m => 
                        m.portal_id === portal_id && m.method_id === method_id
                    );
                    return method ? (method.label || method.method_name) : value;
                }
                return value;
            }).filter(Boolean);
        }
        
        let blockOrderType = OPTIONS_ORDER?.find(type => type?.value == params?.order_type)
        let blockPreOrder = OPTIONS_ORDER_TYPE?.find(type => type?.value == params?.filter_order_type)

        let is_paid = params?.is_paid
        let blockIsPaid = OPTION_IS_PAID.filter(_ => _?.value == is_paid);

        return [blockTypeParcel, blockAfterSaleType, blockPrintStatus, blockFilterMapSme, blockSfSessionPick, blockSfSessionHandover, blockDeadlineStatus, blockDeadlineStatusRtsSlaTime, blockShippingUnit, blockPayments, blockPaymentMethods, blockOrderType, blockPreOrder, blockIsPaid]
    }, [params, coGetPaymentMethods])

    const [blockTags] = useMemo(() => {
        if (!!dataTags?.scGetTags?.length && !!params?.tags) {
            let _tags = params?.tags?.split(",")
            let blockTags = dataTags?.scGetTags?.filter(t => _tags?.some(_ => _ == t?.id + ""))
            return [blockTags]
        }
        return [[]]
    }, [params, dataTags])

    const [blockSalesPersons] = useMemo(() => {
        if (!!optionSubUsers?.length && !!params?.list_sales_person) {
            let _salesPersons = params?.list_sales_person?.split(",")?.map(_ => String(_?.trim()))
            let blockSalesPersons = optionSubUsers?.filter(su => _salesPersons?.some(_ => _ == String(su?.value)))
            return [blockSalesPersons]
        }
        return [[]]
    }, [params, optionSubUsers])

    return (
        <div className="d-flex flex-wrap" style={{ gap: 10 }}>
            {blockAfterSaleType?.length > 0 && (
                <span
                    className={className}
                    style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
                    <span>{`${formatMessage({ defaultMessage: "Lý do" })}: ${map(blockAfterSaleType, "label")?.join(", ")}`}</span>
                    <i className="fas fa-times icon-md ml-4" style={{ cursor: "pointer" }}
                        onClick={() => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "after_sale_type"), })}`.replaceAll("%2C", ","));
                        }}
                    />
                </span>
            )}
            {blockIsPaid?.length > 0 && (
                <span
                    className={className}
                    style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
                    <span>{`${formatMessage({ defaultMessage: "Trạng thái thanh toán" })}: ${map(blockIsPaid, "label")?.join(", ")}`}</span>
                    <i className="fas fa-times icon-md ml-4" style={{ cursor: "pointer" }}
                        onClick={() => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "is_paid"), })}`.replaceAll("%2C", ","));
                        }}
                    />
                </span>
            )}
            {blockTypeParcel?.length > 0 && (
                <span
                    className={className}
                    style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
                >
                    <span>{`${formatMessage({
                        defaultMessage: "Loại kiện hàng",
                    })}: ${map(blockTypeParcel, "label")?.join(", ")}`}</span>
                    <i
                        className="fas fa-times icon-md ml-4"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "type_parcel") })}`.replaceAll("%2C", ","));
                        }}
                    />
                </span>
            )}
            {blockPrintStatus?.length > 0 && (
                <span className={className} style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
                    <span>{`${formatMessage({ defaultMessage: "Trạng thái in" })}: ${map(blockPrintStatus, "label")?.join(", ")}`}</span>
                    <i
                        className="fas fa-times icon-md ml-4"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "print_status") })}`.replaceAll("%2C", ","));
                        }}
                    />
                </span>
            )}

            {blockDeadlineStatus?.length > 0 && (
                <span
                    className={className}
                    style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
                >
                    <span>{`${formatMessage({ defaultMessage: "Hạn bàn giao" })}: ${map(blockDeadlineStatus, "label")?.join(", ")}`}</span>
                    <i
                        className="fas fa-times icon-md ml-4"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "deadline_status"), })}`.replaceAll("%2C", ","));
                        }}
                    />
                </span>
            )}

            {blockDeadlineStatusRtsSlaTime?.length > 0 && (
                <span
                    className={className}
                    style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
                >
                    <span>{`${formatMessage({ defaultMessage: "Hạn CBH" })}: ${map(blockDeadlineStatusRtsSlaTime, "label")?.join(", ")}`}</span>
                    <i
                        className="fas fa-times icon-md ml-4"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "rts_sla_expired"), })}`.replaceAll("%2C", ","));
                        }}
                    />
                </span>
            )}

            {blockSfSessionPick?.length > 0 && (
                <span
                    className={className}
                    style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
                >
                    <span>{`${formatMessage({ defaultMessage: "Xử lý theo danh sách" })}: ${map(blockSfSessionPick, "label")?.join(", ")}`}</span>
                    <i
                        className="fas fa-times icon-md ml-4"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "in_session_pickup"), })}`.replaceAll("%2C", ","));
                        }}
                    />
                </span>
            )}

            {blockSfSessionHandover?.length > 0 && (
                <span
                    className={className}
                    style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
                >
                    <span>{`${formatMessage({ defaultMessage: "Xử lý theo phiên bàn giao" })}: ${map(blockSfSessionHandover, "label")?.join(", ")}`}</span>
                    <i
                        className="fas fa-times icon-md ml-4"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "is_shipping"), })}`.replaceAll("%2C", ","));
                        }}
                    />
                </span>
            )}

            {blockFilterMapSme?.length > 0 && (
                <span
                    className={className}
                    style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
                >
                    <span>{`${formatMessage({
                        defaultMessage: "Trạng thái liên kết hàng hoá kho",
                    })}: ${map(blockFilterMapSme, "label")?.join(", ")}`}</span>
                    <i
                        className="fas fa-times icon-md ml-4"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "filter_map_sme"), })}`.replaceAll("%2C", ","));
                        }}
                    />
                </span>
            )}

            {blockShippingUnit?.length > 0 && (
                <span
                    className={className}
                    style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
                >
                    <span>{`${formatMessage({
                        defaultMessage: "Đơn vị vận chuyển",
                    })}: ${blockShippingUnit?.join(", ")}`}</span>
                    <i
                        className="fas fa-times icon-md ml-4"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "shipping_unit"), })}`.replaceAll("%2C", ","));
                        }}
                    />
                </span>
            )}

            {blockPayments?.length > 0 && (
                <span
                    className={className}
                    style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
                >
                    <span>{`${formatMessage({ defaultMessage: "Phương thức thanh toán sàn" })}: ${blockPayments?.join(", ")}`}</span>
                    <i
                        className="fas fa-times icon-md ml-4"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "payments"), })}`.replaceAll("%2C", ","));
                        }}
                    />
                </span>
            )}
            {blockPaymentMethods?.length > 0 && (
                <span
                    className={className}
                    style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
                >
                    <span>{`${formatMessage({ defaultMessage: "Phương thức thanh toán" })}: ${blockPaymentMethods?.join(", ")}`}</span>
                    <i
                        className="fas fa-times icon-md ml-4"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "payment_methods"), })}`.replaceAll("%2C", ","));
                        }}
                    />
                </span>
            )}
            {blockTags?.length > 0 && <span
                className={className}
                style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
            >
                <span>{`${formatMessage({ defaultMessage: "Tag" })}: ${blockTags?.map(_ => _?.name)?.join(", ")}`}</span>
                <i
                    className="fas fa-times icon-md ml-4"
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                        history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "tags"), })}`.replaceAll("%2C", ","));
                    }}
                />
            </span>}
            {tabManual && blockSalesPersons?.length > 0 && <span
                className={className}
                style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
            >
                <span>{`${formatMessage({ defaultMessage: "Tài khoản phụ" })}: ${blockSalesPersons?.map(_ => _?.label)?.join(", ")}`}</span>
                <i
                    className="fas fa-times icon-md ml-4"
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                        history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "list_sales_person"), })}`.replaceAll("%2C", ","));
                    }}
                />
            </span>}
            {blockOrderType && (
                <span
                    className={className}
                    style={styles}
                >
                    <span>{`${formatMessage({
                        defaultMessage: "Loại đơn hàng",
                    })}: ${blockOrderType?.label}`}</span>
                    <i
                        className="fas fa-times icon-md ml-4"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "order_type") })}`.replaceAll("%2C", ","));
                        }}
                    />
                </span>
            )}
            {blockPreOrder && (
                <span
                    className={className}
                    style={styles}
                >
                    <span>{`${formatMessage({
                        defaultMessage: "Loại đơn",
                    })}: ${blockPreOrder?.label}`}</span>
                    <i
                        className="fas fa-times icon-md ml-4"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                            history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "filter_order_type") })}`.replaceAll("%2C", ","));
                        }}
                    />
                </span>
            )}
        </div>
    );
}

const styles = { border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }
const className = "mb-4 py-2 px-4 d-flex justify-content-between align-items-center"

export default FilterBlock