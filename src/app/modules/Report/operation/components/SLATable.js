import React, { memo, useMemo } from "react";
import { useHistory } from 'react-router-dom';
import { TableBasic } from '../../../../../ui/common';


const SLATable = ({ title, data, type, variables }) => {
    const history = useHistory()
    const transformData = useMemo(() => {
        if (type == 'in-time') {
            return [
                {
                    sla_category: "N < 6h",
                    code: '<6',
                    packed: data?.find(item => item.pack_status === "packed")?.in_sla_6h || 0,
                    pending: data?.find(item => item.pack_status === "pending")?.in_sla_6h || 0,
                    packing: data?.find(item => item.pack_status === "packing")?.in_sla_6h || 0
                },
                {
                    sla_category: "6h <= N < 9h",
                    code: '<9',
                    packed: data?.find(item => item.pack_status === "packed")?.in_sla_6h_9h || 0,
                    pending: data?.find(item => item.pack_status === "pending")?.in_sla_6h_9h || 0,
                    packing: data?.find(item => item.pack_status === "packing")?.in_sla_6h_9h || 0
                },
                {
                    sla_category: "9h <= N < 12h",
                    code: '<12',
                    packed: data?.find(item => item.pack_status === "packed")?.in_sla_9h_12h || 0,
                    pending: data?.find(item => item.pack_status === "pending")?.in_sla_9h_12h || 0,
                    packing: data?.find(item => item.pack_status === "packing")?.in_sla_9h_12h || 0
                },
                {
                    sla_category: "12h <= N < 24h",
                    code: '<24',
                    packed: data?.find(item => item.pack_status === "packed")?.in_sla_over_12h || 0,
                    pending: data?.find(item => item.pack_status === "pending")?.in_sla_over_12h || 0,
                    packing: data?.find(item => item.pack_status === "packing")?.in_sla_over_12h || 0
                },
                {
                    sla_category: "24h <= N < 2 ngày",
                    code: '<2d',
                    packed: data?.find(item => item.pack_status === "packed")?.in_sla_over_1d_2d || 0,
                    pending: data?.find(item => item.pack_status === "pending")?.in_sla_over_1d_2d || 0,
                    packing: data?.find(item => item.pack_status === "packing")?.in_sla_over_1d_2d || 0
                },
                {
                    sla_category: "2 ngày <= N < 3 ngày",
                    code: '<3d',
                    packed: data?.find(item => item.pack_status === "packed")?.in_sla_over_2d_3d || 0,
                    pending: data?.find(item => item.pack_status === "pending")?.in_sla_over_2d_3d || 0,
                    packing: data?.find(item => item.pack_status === "packing")?.in_sla_over_2d_3d || 0
                },
                {
                    sla_category: "N >= 3 ngày",
                    code: '>3d',
                    packed: data?.find(item => item.pack_status === "packed")?.in_sla_over_3d || 0,
                    pending: data?.find(item => item.pack_status === "pending")?.in_sla_over_3d || 0,
                    packing: data?.find(item => item.pack_status === "packing")?.in_sla_over_3d || 0
                }
            ];
        }
        return [
            {
                sla_category: "M < 6h",
                code: '<6',
                packed: data?.find(item => item.pack_status === "packed")?.out_sla_6h || 0,
                pending: data?.find(item => item.pack_status === "pending")?.out_sla_6h || 0,
                packing: data?.find(item => item.pack_status === "packing")?.out_sla_6h || 0
            },
            {
                sla_category: "6h <= M < 9h",
                code: '<9',
                packed: data?.find(item => item.pack_status === "packed")?.out_sla_6h_9h || 0,
                pending: data?.find(item => item.pack_status === "pending")?.out_sla_6h_9h || 0,
                packing: data?.find(item => item.pack_status === "packing")?.out_sla_6h_9h || 0
            },
            {
                sla_category: "9h <= M < 12h",
                code: '<12',
                packed: data?.find(item => item.pack_status === "packed")?.out_sla_9h_12h || 0,
                pending: data?.find(item => item.pack_status === "pending")?.out_sla_9h_12h || 0,
                packing: data?.find(item => item.pack_status === "packing")?.out_sla_9h_12h || 0
            },
            {
                sla_category: "12h <= M < 24h",
                code: '<24',
                packed: data?.find(item => item.pack_status === "packed")?.out_sla_over_12h || 0,
                pending: data?.find(item => item.pack_status === "pending")?.out_sla_over_12h || 0,
                packing: data?.find(item => item.pack_status === "packing")?.out_sla_over_12h || 0
            },
            {
                sla_category: "24h <= M < 2 ngày",
                code: '<2d',
                packed: data?.find(item => item.pack_status === "packed")?.out_sla_over_1d_2d || 0,
                pending: data?.find(item => item.pack_status === "pending")?.out_sla_over_1d_2d || 0,
                packing: data?.find(item => item.pack_status === "packing")?.out_sla_over_1d_2d || 0
            },
            {
                sla_category: "2 ngày <= M < 3 ngày",
                code: '<3d',
                packed: data?.find(item => item.pack_status === "packed")?.out_sla_over_2d_3d || 0,
                pending: data?.find(item => item.pack_status === "pending")?.out_sla_over_2d_3d || 0,
                packing: data?.find(item => item.pack_status === "packing")?.out_sla_over_2d_3d || 0
            },
            {
                sla_category: "M >= 3 ngày",
                code: '>3d',
                packed: data?.find(item => item.pack_status === "packed")?.out_sla_over_3d || 0,
                pending: data?.find(item => item.pack_status === "pending")?.out_sla_over_3d || 0,
                packing: data?.find(item => item.pack_status === "packing")?.out_sla_over_3d || 0
            }
        ];
    }, [data, type]);

    const columns = useMemo(() => {
        return [
            {
                title: type == 'in-time' ? 'Thời gian còn so với hạn' : 'Thời gian trễ',
                dataIndex: 'id',
                width: 200,
                key: 'id',
                render: (item, record) => {
                    return <p ><strong>{record?.sla_category}</strong></p>
                },
                align: 'left',
                fixed: true
            },
            {
                title: 'Chờ đóng gói',
                dataIndex: 'sme',
                width: 200,
                key: 'id',
                render: (item, record) => {
                    return <p style={{ cursor: 'pointer', color: !!record?.pending ? '#ff5629' : 'black' }} onClick={() => {
                        if (record?.pending == 0) {
                            return
                        }
                        history.push('/orders/list')
                    }}>{record?.pending}</p>
                },
                align: 'right',
            },
            {
                title: 'Đang đóng gói',
                dataIndex: 'gmvAmount',
                width: 200,
                key: 'id',
                render: (item, record) => {
                    return <p style={{ cursor: 'pointer', color: !!record?.packing ? '#ff5629' : 'black' }} onClick={() => {
                        if (record?.packing == 0) {
                            return
                        }
                        history.push('/orders/list')
                    }}>{record?.packing}</p>
                },
                align: 'right',

            },
            {
                title: 'Chờ lấy hàng',
                dataIndex: 'nmvAmount',
                width: 200,
                key: 'id',
                render: (item, record) => {
                    return <p style={{ cursor: 'pointer', color: !!record?.packed ? '#ff5629' : 'black' }} onClick={() => {
                        if (record?.packed == 0) {
                            return
                        }
                        history.push('/orders/list')
                    }}>{record?.packed}</p>
                },
                align: 'right',

            },
        ]
    }, [type, history]);

    return (
        <div className="d-flex" style={{ flexDirection: 'column' }}>
            <div className="d-flex justify-content-between align-items-center">
                <p className="mb-4"><strong>{title}</strong></p>
            </div>
            <TableBasic
                columns={columns}
                data={transformData}
                loading={false}
                headerSticky={true}
                headerStickyTop={60}
                error={null}
                emptyMessage="Chưa có dữ liệu"
                components={{
                    header: {
                        wrapper: (props) => (
                            <thead
                                {...props}
                                style={{
                                    background: "#F3F6F9",
                                    fontWeight: "500",
                                }}
                            />
                        ),
                    },
                }}
            />
        </div>
    )
};

export default SLATable;
