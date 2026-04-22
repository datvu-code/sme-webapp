import React, { memo, useLayoutEffect, useMemo, useState } from "react";
import { TooltipWrapper } from "../../../common/TooltipWrapper";
// import RowTable from "./RowTable";
import { useIntl } from "react-intl";
import { Checkbox } from "../../../../../../../_metronic/_partials/controls";
import DetailsOrderDialog from "../../../dialogs/DetailsOrderDialog";
import Table from "rc-table";
import "rc-table/assets/index.css";
import { TableBasic } from "../../../../../../../ui/common/TableBasic";
import { formatNumberToCurrency } from "../../../../../../../utils";
import { toAbsoluteUrl } from "../../../../../../../_metronic/_helpers";
import dayjs from "dayjs";
import { useLocation } from "react-router-dom";
import queryString from 'querystring';

const HEADER_STICKY_TOP_PENDING = 124;
const HEADER_STICKY_TOP_PROCESSED = 173;
const HEADER_STICKY_TOP_PROCESSED_ABNORMAL = 224;

const countLeafColumns = (cols = []) => {
  return cols.reduce((total, col) => {
    if (col?.children) {
      return total + countLeafColumns(col?.children);
    }
    return total + 1;
  }, 0);
};

const flattenColumns = (cols = []) => {
  return cols.flatMap((col) => {
    if (col.children) {
      return flattenColumns(col.children);
    }
    return col;
  });
};

const TableReconciliation = ({ pagination, platform, settlement_abnormal_status, tab_type, setIds, ids, refetch, loading, error, dataTable, stores, positionValue, summaryData }) => {
    const { formatMessage } = useIntl();
    const [selectDetailsOrder, setSelectDetailsOrder] = useState();

    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));

    const headerStickyTop = useMemo(() => {
        const isProcessedTab = params?.tab === "PROCESSED";
        const isAbnormalFilter =
            isProcessedTab && Number(params?.settlement_abnormal) === 2;

        if (isAbnormalFilter) {
            return HEADER_STICKY_TOP_PROCESSED_ABNORMAL;
        }

        if (isProcessedTab) {
            return HEADER_STICKY_TOP_PROCESSED;
        }

        return HEADER_STICKY_TOP_PENDING;
    }, [location?.search, params?.tab, params?.settlement_abnormal]);

    const isSelectAll =
        ids.length > 0 &&
        ids.filter((x) => {
            return dataTable?.some((order) => order.id === x.id);
        })?.length == dataTable?.length;

    const detailOrder = (id) => {
        return window.open(`/orders/${id}` || "", "_blank");
    };
    const selectStore = (id) => stores?.find((store) => store.id == id);
    const checkNegativeNumber = (number) => {
        return formatNumberToCurrency(number) !== 0 ? formatNumberToCurrency(number * -1) : 0;
    };
    const dataTableRc = useMemo(() => {
        return dataTable?.map((order) => {
            return {
                order_id: order,
                store: order?.store_id,
                settlement_amount: order?.settlement_amount,
                settlement_amount_estimate: order?.settlement_amount_estimate,
                settlement_amount_adjustment: order,
                original_price: order?.original_price,
                seller_discount: order?.seller_discount,
                voucher_from_seller: order?.voucher_from_seller,
                seller_coin_cash_back: order?.seller_coin_cash_back,
                seller_shipping_discount: order?.seller_shipping_discount,
                transaction_fee: order?.transaction_fee,
                service_fee: order?.service_fee,
                other_fee: order?.other_fee,
                shipping_fee_adjustment: order?.shipping_fee_adjustment,
                other_fee_adjustment: order?.other_fee_adjustment,
                affiliate_commission: order?.affiliate_commission,
                seller_return_refund: order?.seller_return_refund,
                reverse_shipping_fee: order?.reverse_shipping_fee,
                gift_amount: order?.gift_amount,
                commission_fee: order?.commission_fee,
                payment_fee: order?.payment_fee,
                infrastructure_fee: order?.infrastructure_fee,
                time: tab_type == "PROCESSED" ? order?.payout_time : order?.completed_at,
            };
        });
    }, [dataTable]);

    const coulumTable = [
        {
            title: (
                <div className="d-flex">
                    <Checkbox
                        size="checkbox-md"
                        inputProps={{
                            "aria-label": "checkbox",
                        }}
                        isSelected={isSelectAll}
                        onChange={(e) => {
                            if (isSelectAll) {
                                setIds(
                                    ids.filter((x) => {
                                        return !dataTable?.some((order) => order.id === x.id);
                                    })
                                );
                            } else {
                                const tempArray = [...ids];
                                (dataTable || []).forEach((_returnorder) => {
                                    if (_returnorder && !ids.some((item) => item.id === _returnorder.id)) {
                                        tempArray.push(_returnorder);
                                    }
                                });
                                setIds(tempArray);
                            }
                        }}
                    />
                    {formatMessage({ defaultMessage: "Mã đơn hàng" })}
                </div>
            ),
            dataIndex: "order_id",
            key: "order_id",
            width: 300,
            render: (item) => {
                return (
                    <>
                        <div className="d-flex">
                            <Checkbox
                                size="checkbox-md"
                                inputProps={{
                                    "aria-label": "checkbox",
                                }}
                                isSelected={ids.some((_id) => _id.id == item.id)}
                                onChange={(e) => {
                                    if (ids.some((_id) => _id.id == item.id)) {
                                        setIds((prev) => prev.filter((_id) => _id.id != item.id));
                                    } else {
                                        setIds((prev) => prev.concat([item]));
                                    }
                                }}
                            />
                            <span style={{ cursor: "pointer" }} onClick={() => detailOrder(item?.order_id)}>
                                {item?.order_ref_id}
                            </span>
                        </div>
                        {!!item?.is_adjustment && <p className="text-info text-right">{formatMessage({ defaultMessage: "Điều chỉnh " })}</p>}
                    </>
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: "Gian hàng" }),
            dataIndex: "store",
            key: "store",
            width: 200,
            align: "left",
            render: (item) => {
                return (
                    <div className="d-flex align-items-center">
                        <span>
                            <img style={{ width: "20px", height: "20px", marginRight: "4px" }} src={selectStore(item)?.url}></img>
                        </span>
                        <span>{selectStore(item)?.name}</span>
                    </div>
                );
            },
        },
        tab_type == "PROCESSED"
            ? {
                  title: (
                      <>
                          {platform == "ecommerce" ? formatMessage({ defaultMessage: "Số tiền sàn quyết toán" }) : formatMessage({ defaultMessage: "Số tiền đã quyết toán" })}
                          <TooltipWrapper
                              note={platform == "ecommerce" ? formatMessage({ defaultMessage: "Số tiền sàn đã quyết toán về ví." }) : formatMessage({ defaultMessage: "Số tiền đã quyết toán về ví." })}
                          >
                              <i className="fas fa-info-circle fs-14 ml-2"></i>
                          </TooltipWrapper>
                      </>
                  ),
                  dataIndex: "settlement_amount",
                  key: "settlement_amount",
                  align: "right",
                  width: 150,
                  render: (item) => {
                      return <div>{formatNumberToCurrency(item)}đ</div>;
                  },
              }
            : null,
        {
            title: (
                <>
                    {formatMessage({ defaultMessage: "Số tiền quyết toán ước tính" })}
                    <TooltipWrapper
                        note={formatMessage({
                            defaultMessage: "Số tiền thanh toán ước tính = Giá gốc - Trợ giá và giảm giá từ người bán - phí nền tảng - Chênh lệch - Hoa hồng liên kết - Hoàn tiền.",
                        })}
                    >
                        <i className="fas fa-info-circle fs-14 ml-2"></i>
                    </TooltipWrapper>
                </>
            ),
            dataIndex: "settlement_amount_estimate",
            key: "settlement_amount_estimate",
            align: "right",
            width: 150,
            render: (item) => {
                return <div>{formatNumberToCurrency(item)}đ</div>;
            },
        },
        tab_type == "PROCESSED"
            ? {
                  title: (
                      <>
                          {formatMessage({ defaultMessage: "Số tiền chênh lệch" })}
                          <TooltipWrapper note={formatMessage({ defaultMessage: "Số tiền chênh lệch = Số tiền đã quyết toán - Số tiền quyết toán ước tính." })}>
                              <i className="fas fa-info-circle fs-14 ml-2"></i>
                          </TooltipWrapper>
                      </>
                  ),
                  dataIndex: "settlement_amount_adjustment",
                  key: "settlement_amount_adjustment",
                  align: "right",
                  width: 150,
                  render: (item) => {
                      return (
                          <div className="">
                              {formatNumberToCurrency(item?.settlement_amount_adjustment)}đ
                              {item?.status == "PROCESSED" && (item?.settlement_type_selected == 1 || item?.settlement_type_selected == 2) && (
                                  <TooltipWrapper note={formatMessage({ defaultMessage: "Chi tiết phiếu đã xử lý bất thường." })}>
                                      <img style={{ cursor: "pointer" }} onClick={() => setSelectDetailsOrder(item)} className="ml-3" src={toAbsoluteUrl("/media/svg/tick.svg")} alt=""></img>
                                  </TooltipWrapper>
                              )}
                          </div>
                      );
                  },
              }
            : null,
        {
            title: (
                <>
                    {formatMessage({ defaultMessage: "Giá gốc" })}
                    <TooltipWrapper note={formatMessage({ defaultMessage: "Giá đăng bán của sản phẩm." })}>
                        <i className="fas fa-info-circle fs-14 ml-2"></i>
                    </TooltipWrapper>
                </>
            ),
            dataIndex: "original_price",
            key: "original_price",
            width: 150,
            align: "right",
            render: (item) => {
                return <div>{formatNumberToCurrency(item)}đ</div>;
            },
        },
        {
            title: formatMessage({ defaultMessage: "Trợ phí và giảm giá từ người bán" }),
            align: "left",
            children: [
                {
                    title: (
                        <>
                            {formatMessage({ defaultMessage: "Trợ giá sản phẩm" })}
                            <TooltipWrapper note={formatMessage({ defaultMessage: "Người bán trợ giá sản phẩm." })}>
                                <i className="fas fa-info-circle fs-14 ml-2"></i>
                            </TooltipWrapper>
                        </>
                    ),
                    dataIndex: "seller_discount",
                    key: "seller_discount",
                    align: "left",
                    width: 150,
                    render(item) {
                        return <div className="tw-text-right">{checkNegativeNumber(item)}đ</div>;
                    },
                },
                {
                    title: <>{formatMessage({ defaultMessage: "Chi phí quà tặng" })}</>,
                    dataIndex: "gift_amount",
                    key: "gift_amount",
                    align: "left",
                    width: 150,
                    render(item) {
                        return <div className="tw-text-right">{checkNegativeNumber(item)}đ</div>;
                    },
                },
                {
                    title: (
                        <>
                            {formatMessage({ defaultMessage: "Mã giảm giá" })}
                            <TooltipWrapper note={formatMessage({ defaultMessage: "Giảm giá từ voucher người bán." })}>
                                <i className="fas fa-info-circle fs-14 ml-2"></i>
                            </TooltipWrapper>
                        </>
                    ),
                    dataIndex: "voucher_from_seller",
                    key: "voucher_from_seller",
                    align: "left",
                    width: 150,
                    render: (item) => {
                        return <div className="tw-text-right">{checkNegativeNumber(item)}đ</div>;
                    },
                },
                {
                    title: (
                        <>
                            {formatMessage({ defaultMessage: "Người bán hoàn xu" })}
                            <TooltipWrapper note={formatMessage({ defaultMessage: "Số tiền người bán chi trả để hoàn xu cho người mua." })}>
                                <i className="fas fa-info-circle fs-14 ml-2"></i>
                            </TooltipWrapper>
                        </>
                    ),
                    dataIndex: "seller_coin_cash_back",
                    key: "seller_coin_cash_back",
                    align: "left",
                    width: 150,
                    render: (item) => {
                        return <div className="tw-text-right">{checkNegativeNumber(item)}đ</div>;
                    },
                },
            ],
        },

        {
            title: "Phí nền tảng",
            align: "left",
            children: [
                {
                    title: (
                        <>
                            {formatMessage({ defaultMessage: "Người bán hỗ trợ vận chuyển" })}
                            <TooltipWrapper note={formatMessage({ defaultMessage: "Số tiền nhà bán trợ giá vận chuyển cho người mua." })}>
                                <i className="fas fa-info-circle fs-14 ml-2"></i>
                            </TooltipWrapper>
                        </>
                    ),
                    dataIndex: "seller_shipping_discount",
                    key: "seller_shipping_discount",
                    align: "left",
                    width: 150,
                    render(item) {
                        return <div className="tw-text-right">{checkNegativeNumber(item)}đ</div>;
                    },
                },
                {
                    title: (
                        <>
                            {formatMessage({ defaultMessage: "Phí cố định" })}
                            <TooltipWrapper note={formatMessage({ defaultMessage: "Đối với shopee, phí giao dịch = Phí cố định + Phí thanh toán" })}>
                                <i className="fas fa-info-circle fs-14 ml-2"></i>
                            </TooltipWrapper>
                        </>
                    ),
                    dataIndex: "commission_fee",
                    key: "commission_fee",
                    align: "left",
                    width: 150,
                    render: (item) => {
                        return <div className="tw-text-right">{checkNegativeNumber(item)}đ</div>;
                    },
                },
                {
                    title: <>{formatMessage({ defaultMessage: "Phí thanh toán" })}</>,
                    dataIndex: "payment_fee",
                    key: "payment_fee",
                    align: "left",
                    width: 150,
                    render: (item) => {
                        return <div className="tw-text-right">{checkNegativeNumber(item)}đ</div>;
                    },
                },
                {
                    title: <>{formatMessage({ defaultMessage: "Phí hạ tầng" })}</>,
                    dataIndex: "infrastructure_fee",
                    key: "infrastructure_fee",
                    align: "left",
                    width: 150,
                    render: (item) => {
                        return <div className="tw-text-right">{checkNegativeNumber(item)}đ</div>;
                    },
                },
                {
                    title: (
                        <>
                            {formatMessage({ defaultMessage: "Phí dịch vụ" })}
                            <TooltipWrapper note={formatMessage({ defaultMessage: "Phí dịch vụ nền tảng thu của người bán." })}>
                                <i className="fas fa-info-circle fs-14 ml-2"></i>
                            </TooltipWrapper>
                        </>
                    ),
                    dataIndex: "service_fee",
                    key: "service_fee",
                    width: 150,
                    align: "left",
                    render: (item) => {
                        return <div className="tw-text-right">{checkNegativeNumber(item)}đ</div>;
                    },
                },
                {
                    title: (
                        <>
                            {formatMessage({ defaultMessage: "Phí khác" })}
                            <TooltipWrapper note={formatMessage({ defaultMessage: "Chi phí khác phát sinh từ nền tảng." })}>
                                <i className="fas fa-info-circle fs-14 ml-2"></i>
                            </TooltipWrapper>
                        </>
                    ),
                    dataIndex: "other_fee",
                    key: "other_fee",
                    width: 150,
                    align: "left",
                    render: (item) => {
                        return <div className="tw-text-right">{checkNegativeNumber(item)}đ</div>;
                    },
                },
            ],
        },

        {
            title: formatMessage({ defaultMessage: "Chênh lệch" }),
            align: "left",
            children: [
                {
                    title: (
                        <>
                            {formatMessage({ defaultMessage: "Vận chuyển" })}
                            <TooltipWrapper note={formatMessage({ defaultMessage: "Chênh lệch vận chuyển = Phí vận chuyển người mua trả - phí vận chuyển thực tế." })}>
                                <i className="fas fa-info-circle fs-14 ml-2"></i>
                            </TooltipWrapper>
                        </>
                    ),
                    dataIndex: "shipping_fee_adjustment",
                    key: "shipping_fee_adjustment",
                    align: "left",
                    width: 150,
                    render(item) {
                        return <div className="tw-text-right">{checkNegativeNumber(item)}đ</div>;
                    },
                },
                {
                    title: (
                        <>
                            {formatMessage({ defaultMessage: "Khác" })}
                            <TooltipWrapper note={formatMessage({ defaultMessage: "Các khoản chênh lệch khác phát sinh từ nền tảng." })}>
                                <i className="fas fa-info-circle fs-14 ml-2"></i>
                            </TooltipWrapper>
                        </>
                    ),
                    dataIndex: "other_fee_adjustment",
                    key: "other_fee_adjustment",
                    align: "left",
                    width: 150,
                    render: (item) => {
                        return <div className="tw-text-right">{checkNegativeNumber(item)}đ</div>;
                    },
                },
            ],
        },

        {
            title: (
                <>
                    {formatMessage({ defaultMessage: "Hoa hồng liên kết" })}
                    <TooltipWrapper note={formatMessage({ defaultMessage: "Khoản hoa hồng mà người bán cần trả cho đối tác tiếp thị liên kết." })}>
                        <i className="fas fa-info-circle fs-14 ml-2"></i>
                    </TooltipWrapper>
                </>
            ),
            dataIndex: "affiliate_commission",
            key: "affiliate_commission",
            align: "right",
            width: 150,
            render: (item) => {
                return <div>{checkNegativeNumber(item)}đ</div>;
            },
        },

        {
            title: formatMessage({ defaultMessage: "Hoàn tiền" }),
            key: "store",
            align: "left",
            children: [
                {
                    title: (
                        <>
                            {formatMessage({ defaultMessage: "Hoàn tiền người mua" })}

                            <TooltipWrapper note={formatMessage({ defaultMessage: "Người bán hoàn trả lại tiền = Tiền người bán hoàn trả lại cho người mua + Số tiền mà sàn trợ giá." })}>
                                <i className="fas fa-info-circle fs-14 ml-2"></i>
                            </TooltipWrapper>
                        </>
                    ),
                    dataIndex: "seller_return_refund",
                    key: "seller_return_refund",
                    align: "left",
                    width: 150,
                    render(item) {
                        return <div className="tw-text-right">{checkNegativeNumber(item)}đ</div>;
                    },
                },
                {
                    title: (
                        <>
                            {formatMessage({ defaultMessage: "Phí trả hàng" })}
                            <TooltipWrapper note={formatMessage({ defaultMessage: "Người bán hoàn trả lại tiền = Tiền người bán hoàn trả lại cho người mua + Số tiền mà sàn trợ giá." })}>
                                <i className="fas fa-info-circle fs-14 ml-2"></i>
                            </TooltipWrapper>
                        </>
                    ),
                    dataIndex: "reverse_shipping_fee",
                    key: "reverse_shipping_fee",
                    align: "left",
                    width: 150,
                    render: (item) => {
                        return <div className="tw-text-right">{checkNegativeNumber(item)}đ</div>;
                    },
                },
            ],
        },

        {
            title: (
                <>
                    {tab_type == "PROCESSED" ? formatMessage({ defaultMessage: "Thời gian quyết toán" }) : formatMessage({ defaultMessage: "Thời gian đơn hàng hoàn thành" })}
                    {tab_type == "PROCESSED" ? (
                        <TooltipWrapper note={formatMessage({ defaultMessage: "Thời gian đơn hàng được quyết toán về ví." })}>
                            <i className="fas fa-info-circle fs-14 ml-2"></i>
                        </TooltipWrapper>
                    ) : (
                        <TooltipWrapper note={formatMessage({ defaultMessage: "Thời gian đơn hàng được người mua xác nhận đã nhận được hàng." })}>
                            <i className="fas fa-info-circle fs-14 ml-2"></i>
                        </TooltipWrapper>
                    )}
                </>
            ),
            dataIndex: "time",
            key: "time",
            align: "right",
            width: 150,
            render: (item) => {
                return <div>{!!item ? dayjs(item * 1000).format("DD/MM/YYYY[\n]HH:mm") : ""}</div>;
            },
        },
    ].filter(Boolean);
    
    const summary = () => {
        let totalSettlementAmount = summaryData?.sum_settlement_amount || 0;
        let totalSettlementAmountEstimate = summaryData?.sum_settlement_amount_estimate || 0;
        let totalSettlementAmountAdjustment = summaryData?.sum_settlement_amount_adjustment || 0;
        let totalOriginalPrice = summaryData?.sum_original_price || 0;
        let totalSellerDiscount = summaryData?.sum_seller_discount || 0;
        let totalGiftAmount = summaryData?.sum_gift_amount || 0;
        let totalVoucherFromSeller = summaryData?.sum_voucher_from_seller || 0;
        let totalSellerCoinCashBack = summaryData?.sum_seller_coin_cash_back || 0;
        let totalSellerShippingDiscount = summaryData?.sum_seller_shipping_discount || 0;
        let totalCommissionFee = summaryData?.sum_commission_fee || 0;
        let totalPaymentFee = summaryData?.sum_payment_fee || 0;
        let totalInfrastructureFee = summaryData?.sum_infrastructure_fee || 0;
        let totalServiceFee = summaryData?.sum_service_fee || 0;
        let totalOtherFee = summaryData?.sum_other_fee || 0;
        let totalShippingFeeAdjustment = summaryData?.sum_shipping_fee_adjustment || 0;
        let totalOtherFeeAdjustment = summaryData?.sum_other_fee_adjustment || 0;
        let totalAffiliateCommission = summaryData?.sum_affiliate_commission || 0;
        let totalSellerReturnRefund = summaryData?.sum_seller_return_refund || 0;
        let totalReverseShippingFee = summaryData?.sum_reverse_shipping_fee || 0;

        return (
            <Table.Summary fixed="bottom">
                <Table.Summary.Row style={{ textAlign: "right", height: 60, fontWeight: "bold", fontSize: "14px" }}>
                    <Table.Summary.Cell width={300}>{formatMessage({ defaultMessage: "Tổng cộng" })}</Table.Summary.Cell>
                    <Table.Summary.Cell width={200}></Table.Summary.Cell>
                    {tab_type == "PROCESSED" && <Table.Summary.Cell width={150}>{formatNumberToCurrency(totalSettlementAmount)}đ</Table.Summary.Cell>}
                    <Table.Summary.Cell width={150}>{formatNumberToCurrency(totalSettlementAmountEstimate)}đ</Table.Summary.Cell>
                    {tab_type == "PROCESSED" && <Table.Summary.Cell width={150}>{formatNumberToCurrency(totalSettlementAmountAdjustment)}đ</Table.Summary.Cell>}
                    <Table.Summary.Cell width={150}>{formatNumberToCurrency(totalOriginalPrice)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalSellerDiscount)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalGiftAmount)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalVoucherFromSeller)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalSellerCoinCashBack)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalSellerShippingDiscount)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalCommissionFee)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalPaymentFee)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalInfrastructureFee)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalServiceFee)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalOtherFee)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalShippingFeeAdjustment)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalOtherFeeAdjustment)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalAffiliateCommission)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalSellerReturnRefund)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}>{checkNegativeNumber(totalReverseShippingFee)}đ</Table.Summary.Cell>
                    <Table.Summary.Cell width={150}></Table.Summary.Cell>
                </Table.Summary.Row>
            </Table.Summary>
        );
    };

    return (
        <>
            {selectDetailsOrder && <DetailsOrderDialog onHide={() => setSelectDetailsOrder()} show={!!selectDetailsOrder} selectDetailsOrder={selectDetailsOrder} />}

            <TableBasic
                columns={coulumTable}
                data={dataTableRc || []}
                loading={loading}
                error={error}
                refetch={refetch}
                headerStickyTop={headerStickyTop}
                enableHorizontalScroll={true}
                rowKey="id"
                // tableStyle={{ opacity: loading ? 0.4 : 1 }}
                summary={summary}
                pagination={pagination}
            />
        </>
    );
};

export default memo(TableReconciliation);
