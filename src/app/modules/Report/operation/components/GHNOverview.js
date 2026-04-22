import React from "react";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { formatNumberToCurrency } from "../../../../../utils";


const GHNOverview = ({ data }) => {
    return <>
        <div className="row">
            <div className="col-6">
                <Card style={{ border: '1px solid #41E432' }}>
                    <CardBody>
                        <div className="d-flex align-items-center" style={{ flexDirection: 'column' }} align='center'>
                            <p><strong>Đơn giao hàng nhanh</strong></p>
                            <p style={{ fontSize: '20px', marginTop: 10, color: "#41E432" }}><strong>{formatNumberToCurrency(data?.total_fast_order || 0)}</strong></p>
                            <p style={{ fontSize: '16px', marginTop: 10, color: "#41E432" }}><strong>{data?.fast_delivery_rate || 0}%</strong></p>
                        </div>
                    </CardBody>
                </Card>
            </div>
            <div className="col-6">
                <Card style={{ border: '1px solid #ff4d4f' }}>
                    <CardBody>
                        <div className="d-flex align-items-center" style={{ flexDirection: 'column' }} >
                            <p><strong>Đơn chưa giao hàng đúng hạn</strong></p>
                            <p style={{ fontSize: '20px', marginTop: 10, color: "#ff4d4f" }}><strong>{formatNumberToCurrency(data?.total_fast_order_pending || 0)}</strong></p>
                            <p style={{ fontSize: '16px', marginTop: 10, color: "#ff4d4f" }}><strong>{data?.delivery_pending_rate || 0}%</strong></p>
                        </div>
                    </CardBody>
                </Card>
            </div>
        </div>
    </>
};

export default GHNOverview;