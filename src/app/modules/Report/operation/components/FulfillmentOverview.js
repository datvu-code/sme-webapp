import React, { memo, useLayoutEffect, useMemo } from "react";
import classNames from "classnames";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { OverlayTrigger, Tooltip } from "react-bootstrap";

const FullfillmentOverview = ({ data }) => {
    const [total_to_provider_wms, total_package, total_tts_expired, total_pending, total_warehouse_error,
        total_platform_error, total_tts_expire_soon, total_cancel_by_tts_expired, total_to_self_wms, total_packed
    ] = useMemo(() => {
        let totalToProviderWms = 0
        let totalPackage = 0
        let totalTtsExpired = 0
        let totalPending = 0
        let totalWarehouseError = 0
        let totalPlatformError = 0
        let totalTtsExpireSoon = 0
        let totalCancelByTtsExpired = 0
        let totalToSelfWms = 0
        let totalPacked = 0
        data?.forEach(_data => {
            totalToProviderWms += _data?.total_to_provider_wms
            totalPackage += _data?.total_package
            totalTtsExpired += _data?.total_tts_expired
            totalPending += _data?.total_pending
            totalWarehouseError += _data?.total_warehouse_error
            totalPlatformError += _data?.total_platform_error
            totalTtsExpireSoon += _data?.total_tts_expire_soon
            totalCancelByTtsExpired += _data?.total_cancel_by_tts_expired
            totalToSelfWms += _data?.total_to_self_wms
            totalPacked += _data?.total_packed
        })
        return [totalToProviderWms, totalPackage, totalTtsExpired, totalPending, totalWarehouseError, totalPlatformError,
            totalTtsExpireSoon, totalCancelByTtsExpired, totalToSelfWms, totalPacked
        ]
    }, [data])

    const percent = total_package != 0
        ? Number(((total_to_provider_wms + total_to_self_wms) / total_package * 100).toFixed(2))
        : 0;
    return <>
        <div className="row">
            <div className="col-6">
                <Card style={{ border: '1px solid #1890ff' }}>
                    <CardBody>
                        <div className="d-flex align-items-center">
                            <div className="d-flex align-items-center" style={{ width: '40%', flexDirection: 'column', height: '100%' }}>
                                <p><strong>Đơn đẩy sang kho</strong>
                                <OverlayTrigger
                                    overlay={
                                        <Tooltip>
                                            Các đơn hàng đang cần xử lý
                                        </Tooltip>
                                    }
                                    >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="ml-1 bi bi-info-circle" viewBox="0 0 16 16">
                                        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                                        <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                                    </svg>
                                </OverlayTrigger></p>
                                <p style={{ fontSize: '20px', marginTop: 10 }}><strong>{total_to_provider_wms + total_to_self_wms}</strong></p>
                            </div>
                            <div  className="d-flex align-items-end" style={{ width: '60%', position: 'relative', flexDirection: 'column' }}>
                                {/* <Progress percent={percent} showInfo={false} strokeWidth={20} strokeColor={percent !== 100 ? '#ff4d4f' : '#52c41a'} /> */}
                                <div style={{ width: '100%', height: '20px', backgroundColor: '#f5f5f5', borderRadius: '10px' }}>
                                    <div
                                    style={{
                                        width: `${percent}%`,
                                        height: '100%',
                                        backgroundColor: percent !== 100 ? '#ff4d4f' : '#52c41a',
                                        borderRadius: '10px',
                                        transition: 'width 0.3s ease',
                                    }}
                                    />
                                </div>
                                <div className={`progress-percent left`} style={{ color: 'black' }}>{percent}%</div>
                                <p><span style={{ color: (total_to_provider_wms + total_to_self_wms) != total_package ? '#ff4d4f' : 'black' }}>{(total_to_provider_wms + total_to_self_wms)}</span>/{total_package}</p>
                            </div>
                        </div>
                    </CardBody>
                </Card>
            </div>
            <div className="col-3">
                <Card style={{ border: '1px solid #ff4d4f'}}>
                    <CardBody>
                        <div className="d-flex align-items-center">
                            <div className="d-flex align-items-center" style={{ width: '100%', flexDirection: 'column', height: '100%' }}>
                                <p><strong>Đơn hàng lỗi kho</strong></p>
                                <p style={{ fontSize: '20px', marginTop: 10 }}><strong>{total_warehouse_error}</strong></p>
                            </div>
                        </div>
                    </CardBody>
                </Card>

            </div>
            <div className="col-3">
                <Card style={{ border: '1px solid #faad14'}}>
                    <CardBody>
                        <div className="d-flex align-items-center">
                            <div className="d-flex align-items-center" style={{ width: '100%', flexDirection: 'column' }}>
                                <p><strong>Đơn hàng lỗi sàn</strong></p>
                                <p style={{ fontSize: '20px', marginTop: 10 }}><strong>{total_platform_error}</strong></p>
                            </div>
                        </div>
                    </CardBody>
                </Card>

            </div>

            {/* <Row gutter={20}>
                </Row> */}

        </div>
        <div className="row" style={{ marginTop: '20px', justifyContent: 'center' }}>
            <div className="col-3">
                <Card style={{ border: '1px solid #ff4d4f' }}>
                    <CardBody>
                        <div className="d-flex align-items-center">
                            <div className="d-flex align-items-center" style={{ width: '100%', flexDirection: 'column' }}>
                                <p><strong>Đơn quá hạn</strong></p>
                                <p style={{ fontSize: '20px', marginTop: 10 }}><strong>{total_tts_expired}</strong></p>
                            </div>
                        </div>
                    </CardBody>
                </Card>

            </div>
            <div className="col-3">
                <Card style={{ border: '1px solid #faad14' }}>
                    <CardBody>
                    <div className="d-flex align-items-center">
                        <div className="d-flex align-items-center" style={{ width: '100%', flexDirection: 'column' }}>
                            <p><strong>Đơn sắp hết hạn</strong></p>
                            <p style={{ fontSize: '20px', marginTop: 10 }}><strong>{total_tts_expire_soon}</strong></p>
                        </div>
                    </div>
                    </CardBody>
                </Card>

            </div>
            <div className="col-3">
                <Card style={{ border: '1px solid #52c41a' }}>
                    <CardBody>
                    <div className="d-flex align-items-center">
                        <div className="d-flex align-items-center" style={{ width: '100%', flexDirection: 'column' }}>
                            <p><strong>Đơn chờ đóng gói</strong></p>
                            <p style={{ fontSize: '20px', marginTop: 10 }}><strong>{total_pending}</strong></p>
                        </div>
                    </div>
                    </CardBody>
                </Card>

            </div>
            <div className="col-3">
                <Card style={{ border: '1px solid #52c41a' }}>
                    <CardBody>
                    <div className="d-flex align-items-center">
                        <div className="d-flex align-items-center" style={{ width: '100%', flexDirection: 'column' }}>
                            <p><strong>Đơn chờ lấy hàng</strong></p>
                            <p style={{ fontSize: '20px', marginTop: 10 }}><strong>{total_packed}</strong></p>
                        </div>
                    </div>
                    </CardBody>
                </Card>

            </div>
        </div>
    </>
};

export default FullfillmentOverview;