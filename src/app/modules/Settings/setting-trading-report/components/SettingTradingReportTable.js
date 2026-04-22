import React, { useMemo, useState } from "react";
import { TableBasic, Tab } from "@/ui/common"
import Card from "@/ui/common/Card"
import { RadioGroupStandalone } from "@/ui/common/RadioGroup";
import { useIntl } from "react-intl";
import { LARK_COST_OPTIONS } from "../constant";
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import ModalHistoriesFee from "../dialogs/ModalHistoriesFee"
import { useSelector } from "react-redux";

const SettingTradingReportTable = ({ tabs, dataTable, onChangeLarkCost, larkCostValue  }) => {
    const { formatMessage } = useIntl();
    const { user } = useSelector((state) => state.auth);
    const [showHistory, setShowHistory] = useState({
        visible: false,
        store_id: null,
        fee_code: null,
    });

    const columns = useMemo(() => [
        {
            title: 'Chỉ số',
            dataIndex: 'fee_name',
            key: 'fee_name',
            width: 200,
            align: 'center',
            // fixed: 'left',
            render: (item) => <span className=''>{item}</span>,
        },
        {
            title: 'Tỷ lệ dự tính (Đơn vị: %)',
            dataIndex: 'value',
            key: 'value',
            width: 100,
            align: 'center',
            render: (item) => <span className=''>{item}</span>,
        },
        {
            title: 'Lịch sử cập nhật',
            width: 150,
            align: 'center',
            render: (_, record) => (
                <span
                    className='tw-cursor-pointer tw-text-primary'
                    onClick={() => setShowHistory({
                        visible: true,
                        store_id: record?.store_id,
                        fee_code: record?.fee_code,
                    })}
                >
                    {formatMessage({ defaultMessage: "Xem chi tiết" })}
                </span>
            )
        },
    ], [formatMessage])
    console.log(!!user?.is_subuser && !user?.permissions?.includes('business_report_setting_action'))
    return (
        <>
            {showHistory && (
                <ModalHistoriesFee
                    show={showHistory?.visible}
                    store_id={showHistory?.store_id}
                    fee_code={showHistory?.fee_code}
                    onHide={() => setShowHistory({
                        visible: false,
                        store_id: null,
                        fee_code: null,
                    })}
                />
            )}
            <Card title={formatMessage({ defaultMessage: "Nguồn lấy dữ liệu" })}>
                <div className="tw-flex tw-items-center tw-justify-between">
                    <RadioGroupStandalone
                        disabled={!!user?.is_subuser && !user?.permissions?.includes('business_report_setting_action')}
                        label={
                            <div className="tw-flex tw-items-center">
                                <span>
                                    {formatMessage({ defaultMessage: 'Lấy dữ liệu chi phí từ Lark' })}
                                </span>

                                <OverlayTrigger
                                    placement="top"
                                    overlay={
                                        <Tooltip>
                                            <span>{formatMessage({ defaultMessage: "Hệ thống lấy dữ liệu Livestream, Booking từ Lark của nhà bán" })}</span>
                                        </Tooltip>
                                    }
                                >
                                    <i className="fas fa-info-circle fs-14 ml-2" style={{ cursor: "pointer" }} />
                                </OverlayTrigger>
                            </div>
                        }
                        name="lark_cost"
                        value={larkCostValue}
                        options={LARK_COST_OPTIONS}
                        className="tw-flex tw-items-center tw-mb-0"
                        itemClassname="tw-ml-3"
                        onChange={(value) => {
                            if (onChangeLarkCost) {
                                onChangeLarkCost(value);
                            }
                        }}
                    />
                </div>

            </Card>

            <Card className="tw-mt-4" isCardInline title={formatMessage({ defaultMessage: "Ước tính chi phí" })}>
                <div className="d-flex w-100">
                    <div style={{ flex: 1 }}>
                        <Tab tabs={tabs} />
                    </div>
                </div>
            </Card>

            <TableBasic 
                columns={columns}
                data={dataTable?.cfGetListFeeConfig?.data || []}
            />
        </>
    );
};

export default SettingTradingReportTable;
