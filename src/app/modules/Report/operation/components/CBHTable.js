import React, { useMemo } from "react";
import { useHistory } from 'react-router-dom';
import { TableBasic } from '../../../../../ui/common';


const CBHTable = ({ title, data, type }) => {
    const history = useHistory()
    const transformData = useMemo(() => {
        if (type == 'in-time') {
            return [
                {
                    sla_category: "N < 1.5h",
                    pending: data?.reduce((acc, item) => acc + item.in_sla_1h30p, 0) || 0,
                },
                {
                    sla_category: "1.5h <= N < 12h",
                    pending: data?.reduce((acc, item) => acc + item.in_sla_1h30p_12h, 0) || 0,
                },
                {
                    sla_category: "12h <= N < 24h",
                    pending: data?.reduce((acc, item) => acc + item.in_sla_over_12h, 0) || 0,
                },
                {
                    sla_category: "24h <= N < 2 ngày",
                    pending: data?.reduce((acc, item) => acc + item.in_sla_over_1d_2d, 0) || 0,
                },
                {
                    sla_category: "N >= 2 ngày",
                    pending: data?.reduce((acc, item) => acc + item.in_sla_over_2d, 0) || 0,
                }
            ];
        }
        return [
            {
                sla_category: "M < 1.5h",
                pending: data?.reduce((acc, item) => acc + item.out_sla_1h30p, 0) || 0,
            },
            {
                sla_category: "1.5h <= M < 12h",
                pending: data?.reduce((acc, item) => acc + item.out_sla_1h30p_12h, 0) || 0,
            },
            {
                sla_category: "12h <= M < 24h",
                pending: data?.reduce((acc, item) => acc + item.out_sla_over_12h, 0) || 0,
            },
            {
                sla_category: "24h <= M < 2 ngày",
                pending: data?.reduce((acc, item) => acc + item.out_sla_over_1d_2d, 0) || 0,
            },
            {
                sla_category: "M >= 2 ngày",
                pending: data?.reduce((acc, item) => acc + item.out_sla_over_2d, 0) || 0,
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
                title: 'Số lượng',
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
                align: 'center',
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

export default CBHTable;
