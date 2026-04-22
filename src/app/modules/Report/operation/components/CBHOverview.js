import React, { useMemo } from "react";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";


const CBHOverview = ({ data }) => {
    const [sumInTime, sumOutTime] = useMemo(() => {
        if (!data?.length) return [0, 0]
        let sumIn = 0
        let sumOut = 0
        data?.forEach(_data => {
            sumIn += _data?.in_sla_1h30p + _data?.in_sla_1h30p_12h + _data?.in_sla_over_12h + _data?.in_sla_over_1d_2d + _data?.in_sla_over_2d
            sumOut += _data?.out_sla_1h30p + _data?.out_sla_1h30p_12h + _data?.out_sla_over_12h + _data?.out_sla_over_1d_2d + _data?.out_sla_over_2d
        })
        return [sumIn, sumOut]
    }, [data])

    return <>
        <div className="row">
            <div className="col-6">
                <Card style={{ border: '1px solid #faad14' }}>
                    <CardBody>
                        <div className="d-flex align-items-center" style={{ flexDirection: 'column' }} align='center'>
                            <p><strong>Đơn đang xử lý trong hạn</strong></p>
                            <p style={{ fontSize: '20px', marginTop: 10 }}><strong>{sumInTime}</strong></p>
                        </div>
                    </CardBody>
                </Card>
            </div>
            <div className="col-6">
                <Card style={{ border: '1px solid #ff4d4f' }}>
                    <CardBody>
                        <div className="d-flex align-items-center" style={{ flexDirection: 'column' }} >
                            <p><strong>Đơn đang xử lý trễ hạn</strong></p>
                            <p style={{ fontSize: '20px', marginTop: 10 }}><strong>{sumOutTime}</strong></p>
                        </div>
                    </CardBody>
                </Card>
            </div>
        </div>
    </>
};

export default CBHOverview;