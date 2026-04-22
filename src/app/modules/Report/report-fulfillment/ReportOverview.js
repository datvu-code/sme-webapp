import React, { memo, useMemo } from "react";
import { useQuery } from "@apollo/client";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import query_report_fullfillmentOverview from "../../../../graphql/query_report_fullfillmentOverview";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";

const ReportOverview = ({ variables }) => {
    const { data, loading } = useQuery(query_report_fullfillmentOverview, {
        variables: variables,
        fetchPolicy: 'no-cache',
    })

    const dataTable = useMemo(() => {
        if (!data?.report_fullfillmentOverview) return {}
        return data?.report_fullfillmentOverview
    }, [data?.report_fullfillmentOverview])
    return <Card>
        <LoadingDialog show={loading}/>
        <CardBody>
            {!loading && <div className="row">
                <div className="col-3" style={{textAlign: 'center'}}>
                    <p style={{ fontWeight: 'bold'}}>SLA</p>
                    <div 
                        style={{ 
                            position: 'relative', 
                            width: '80px', 
                            height: '80px',
                            margin:'auto' 
                        }}>
                        <svg viewBox="0 0 36 36" width="100%" height="100%">
                            <path
                            d="M18 2.0845
                                a 15.9155 15.9155 0 0 1 0 31.831
                                a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="#f0f0f0"
                            strokeWidth="4"
                            />
                            <path
                            d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="#52c41a"
                            strokeWidth="4"
                            strokeDasharray={`${dataTable?.totalProcessedShipped !== 0 
                                ? Math.round((dataTable?.totalProcessedSuccess / dataTable?.totalProcessedShipped) * 100) 
                                : 0}, 100`}
                            />
                        </svg>
                        <div 
                            style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            fontWeight: 'bold'
                            }}
                        >
                            {dataTable?.totalProcessedShipped !== 0 
                            ? Math.round((dataTable?.totalProcessedSuccess / dataTable?.totalProcessedShipped) * 100) 
                            : 0}%
                        </div>
                    </div>
                </div>

                <div className="col-3">
                    <div style={{ textAlign: 'center' }}>
                        <span style={{ fontWeight: 'bold' }}>Tỷ lệ đơn đạt SLA</span>
                        <div style={{ fontWeight: 'bold', fontSize: '20px', marginTop: '10px', color: '#52c41a' }}>
                        {dataTable?.totalProcessedShipped !== 0 
                            ? Math.round((dataTable?.totalProcessedSuccess / dataTable?.totalProcessedShipped) * 100) 
                            : 0} %
                        </div>
                    </div>
                </div>

                <div className="col-3">
                    <div style={{ textAlign: 'center' }}>
                        <span style={{ fontWeight: 'bold' }}>Tỷ lệ đơn không đạt SLA</span>
                        <div style={{ fontWeight: 'bold', fontSize: '20px', marginTop: '10px', color: '#ff4d4f' }}>
                        {dataTable?.totalProcessedShipped !== 0 
                            ? Math.round((dataTable?.totalProcessedFail / dataTable?.totalProcessedShipped) * 100) 
                            : 0} %
                        </div>
                    </div>
                </div>

                <div className="col-3">
                    <div style={{ textAlign: 'center' }}>
                        <span style={{ fontWeight: 'bold' }}>Tổng số đơn hủy do vi phạm SLA</span>
                        <div style={{ fontWeight: 'bold', fontSize: '20px', marginTop: '10px', color: '#ff4d4f' }}>
                        {dataTable?.totalCancelBySla || 0}
                    </div>
                </div>
            </div>
        </div>}
    </CardBody>
  </Card>
};

export default ReportOverview;