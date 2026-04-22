import React, { memo, useLayoutEffect, useMemo } from "react";
import classNames from "classnames";
import { CardBody, Card } from "../../../../../_metronic/_partials/controls";


const SLAOverview = ( { data }) => {
    const [sumInTime, sumOutTime] = useMemo(() => {
        if (!data?.length) return [0, 0]
        let sumIn = 0
        let sumOut = 0
        data?.forEach(_data => {
            sumIn += _data?.in_sla_6h + _data?.in_sla_6h_9h + _data?.in_sla_9h_12h + _data?.in_sla_over_12h + _data?.in_sla_over_1d_2d + _data?.in_sla_over_2d_3d + _data?.in_sla_over_3d
            sumOut += _data?.out_sla_6h + _data?.out_sla_6h_9h + _data?.out_sla_9h_12h + _data?.out_sla_over_12h + _data?.out_sla_over_1d_2d + _data?.out_sla_over_2d_3d + _data?.out_sla_over_3d
        })
        return [sumIn, sumOut]
    }, [data])

    return <>
        <div className="row">
            <div className="col-6">
                <Card style={{ border: '1px solid #faad14' }}>
                    <CardBody>
                        <div className="d-flex align-items-center" style={{flexDirection: 'column'}} align='center'>
                            <p><strong>Đơn đang xử lý trong hạn</strong></p>
                            <p style={{ fontSize: '20px', marginTop: 10 }}><strong>{sumInTime}</strong></p>
                        </div>
                    </CardBody>
                </Card>
            </div>
            <div className="col-6">
                <Card style={{ border: '1px solid #ff4d4f' }}>
                    <CardBody>
                        <div className="d-flex align-items-center" style={{flexDirection: 'column'}} >
                            <p><strong>Đơn đang xử lý trễ hạn</strong></p>
                            <p style={{ fontSize: '20px', marginTop: 10 }}><strong>{sumOutTime}</strong></p>
                        </div>
                    </CardBody>
                </Card>
            </div>
        </div>
    </>
};

export default SLAOverview;