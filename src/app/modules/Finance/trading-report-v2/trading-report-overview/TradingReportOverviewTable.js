import React, { Fragment, memo, useCallback, useMemo, useState, useEffect } from 'react';
import Table from 'rc-table';
import 'rc-table/assets/index.css'
import clsx from 'clsx';
import { formatNumberToCurrency } from '../../../../../utils';
import { useQuery } from '@apollo/client';
import { useIntl } from 'react-intl';
import {useLocation} from 'react-router-dom'
import queryString from 'querystring'
import query_cfGetFinanceReport from '../../../../../graphql/query_cfGetFinanceReport';
import { TITLE_MAP } from '../TradingReportHelper';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { CustomExpandIcon } from "../components/CustomExpandIcon"
import { TableBasic } from '@/ui/common';

function buildTree(rows) {
    const map = {};
    const roots = [];
    
    // Tạo map nhanh
    rows.forEach((row) => {
      map[row?.key] = { ...row, children: [] }; // copy + thêm children
    });
    
    // Build tree
    rows.forEach((row) => {
        if (row?.parent_key && map[row?.parent_key]) {
            // Gắn vào cha
            map[row?.parent_key]?.children?.push(map[row?.key]);
        } else {
            // Không có parent_key → là root
            roots.push(map[row?.key]);
        }
    });
    
    return roots;
}

const ROW_COLOR_CONFIG = [
    {
        keys: ["net_revenue", "selling_expense", "promotion_expense"],
        className: "row-blue"
    },
    {
        keys: ["service_fee", "affiliate_marketing_expense", "ads_expense"],
        className: "row-green"
    },
    {
        keys: ["total_accounting_profit_before_tax"],
        className: "row-yellow"
    }
];

const createRowClassName = (configs = []) => {
    return (key, record) => {
        for (const config of configs) {
            if (config?.keys?.includes(key)) {
                return config.className;
            }
        }
        return "";
    };
};

const getRowClassName = createRowClassName(ROW_COLOR_CONFIG);

const isAllZero = (values) => {
    if (!values) return true;

    return Object.values(values).every((item) => {
        if (!item || typeof item.value !== "number") return true;
        return item.value === 0;
    });
};

const filterTree = (nodes) => {
    return nodes
        .map((node) => {
            if (node.children?.length) {
                const filteredChildren = filterTree(node.children);

                // nếu còn child thì giữ node
                if (filteredChildren.length > 0) {
                    return { ...node, children: filteredChildren };
                }
            }

            // nếu là leaf → check zero
            if (!node.children?.length) {
                return isAllZero(node.values) ? null : node;
            }

            // node có children nhưng bị filter hết
            return null;
        })
        .filter(Boolean);
};

const TradingReportOverviewTable = ({ variables, hideZeroRows  }) => {
    const { formatMessage } = useIntl();
    const location = useLocation()
    const [expandedKeys, setExpandedKeys] = useState([]);

    const params = queryString.parse(location.search.slice(1, 100000));
    const {data: cfGetFinanceReport, loading} = useQuery(query_cfGetFinanceReport, {
        variables,
        fetchPolicy: 'cache-and-network'
    })

    const headers = useMemo(() => {
        if (!cfGetFinanceReport?.cfGetFinanceReport?.data) return {}
        return cfGetFinanceReport?.cfGetFinanceReport?.data?.headers
    }, [cfGetFinanceReport])

    const { dataTable, summaryRow } = useMemo(() => {
        const rows = cfGetFinanceReport?.cfGetFinanceReport?.data?.rows;
        if (!rows) return { dataTable: [], summaryRow: null };

        const summary = rows.find(
            (row) => row.key === "total_accounting_profit_before_tax"
        );

        const normalRows = rows.filter(
            (row) => row.key !== "total_accounting_profit_before_tax"
        );

        const cleanData = buildTree(normalRows);

        const mapRows = (nodes, prefix = '', level = 1) => {
            return nodes.map((node, index) => {
                const number = index + 1;

                const formattedNumber = prefix === ''
                    ? number.toString().padStart(2, '0')
                    : number.toString();

                const normalizedPrefix = prefix
                    ? prefix.split('.').map((seg, i) => i === 0 ? seg.replace(/^0+/, '') : seg).join('.')
                    : '';

                const newCode = normalizedPrefix ? `${normalizedPrefix}.${formattedNumber}` : formattedNumber;

                return {
                    ...node,
                    newCode,
                    level,
                    title: node.label || TITLE_MAP[node.key] || node.key,
                    children: node.children?.length ? mapRows(node.children, newCode, level + 1 ) : []
                };
            });
        };

        let finalData = mapRows(cleanData);

        if (hideZeroRows) {
            finalData = filterTree(finalData);
        }

        return {
            dataTable: finalData,
            summaryRow: summary
        };

    }, [cfGetFinanceReport, hideZeroRows]);

    const summary = () => {
        if (!summaryRow) return null;
        const values = summaryRow?.values;

        return (
            <Table.Summary fixed="bottom">
                <Table.Summary.Row className="row-yellow" style={{ fontWeight: 700 }}>
                    
                    {/* Mã số */}
                    <Table.Summary.Cell index={0} align='center'><span>10</span></Table.Summary.Cell>

                    {/* Khoản mục */}
                    <Table.Summary.Cell index={1}>
                        <span className='fs-16' style={{ marginLeft: 24 }}>{summaryRow?.label}</span>
                    </Table.Summary.Cell>

                    {params?.time_type != 2 && (
                        <Table.Summary.Cell index={2} align="right">
                            {formatNumberToCurrency(values?.estimate?.value)}
                        </Table.Summary.Cell>
                    )}

                    {/* actual */}
                    <Table.Summary.Cell index={3} align="right">
                        {formatNumberToCurrency(values?.actual?.value)}
                    </Table.Summary.Cell>
                    
                    {/* actual_M_1 */}
                    <Table.Summary.Cell index={4} align="right">
                        {formatNumberToCurrency(values?.actual_M_1?.value)}
                    </Table.Summary.Cell>

                    {/* actual_M_2 */}
                    <Table.Summary.Cell index={5} align="right">
                        {formatNumberToCurrency(values?.actual_M_2?.value)}
                    </Table.Summary.Cell>

                    {/* actual_M_12 */}
                    <Table.Summary.Cell index={6} align="right">
                        {formatNumberToCurrency(values?.actual_M_12?.value)}
                    </Table.Summary.Cell>

                    {/* growth_rate_M_M_1 */}
                    <Table.Summary.Cell index={7} align="center">
                        {renderGrowthColumn(values?.growth_rate_M_M_1)}
                    </Table.Summary.Cell>

                    {/* growth_rate_M_M_12 */}
                    <Table.Summary.Cell index={8} align="center">
                        {renderGrowthColumn(values?.growth_rate_M_M_1)}
                    </Table.Summary.Cell>

                    {/* growth_rate_M_1_M_2 */}
                    <Table.Summary.Cell index={9} align="center">
                        {renderGrowthColumn(values?.growth_rate_M_1_M_2)}
                    </Table.Summary.Cell>

                </Table.Summary.Row>
            </Table.Summary>
        );
    };

    const allKeys = useMemo(() => {
        const keys = [];

        const traverse = (nodes) => {
            nodes.forEach(node => {
                if (node?.children?.length) {
                    keys.push(node.key);
                    traverse(node.children);
                }
            });
        };

        traverse(dataTable);
        return keys;
    }, [dataTable]);

    useEffect(() => {
        setExpandedKeys(allKeys);
    }, [allKeys]);

    const handleExpand = (expanded, record) => {
        setExpandedKeys(prev =>
            expanded
                ? [...prev, record.key] // mở
                : prev.filter(k => k !== record.key) // đóng
        );
    };

    const renderValueColumn = (item) => {
        if (!item || typeof item.value !== 'number') {
            return <span className="font-weight-bold">--</span>;
        }

        const { value } = item;
        
        return (
            <span className="font-weight-bolder text-dark">
                {formatNumberToCurrency(value)}
            </span>
        );
    };

    const renderGrowthColumn = (item, record) => {
        if (!item || item.value === null || item.value === undefined || item.type !== 'percent' || typeof item.value !== 'number') {
            return <span className="font-weight-bold">--</span>;
        }

        const { value } = item;
        const isIncrease = value >= 0;
        const iconClass = isIncrease ? 'fa-sort-up' : 'fa-sort-down';
        const colorStyle = { color: isIncrease ? '#00DB6D' : '#FF0000', position: 'relative', top: isIncrease ? 3 : -2 };

        const content = (
            <div className='d-flex align-items-center justify-content-center'>
                <i className={`fas ${iconClass} mr-2`} style={colorStyle} />
                <span className={clsx('font-weight-bolder', isIncrease ? 'text-success' : 'text-danger')}>
                    {`${Math.abs(value).toFixed(2)}`}
                </span>
            </div>
        );

        return content;
    };

    const estimateColumn = {
        title: `${headers["estimate"]} (VNĐ)`,
        dataIndex: ["values", "estimate"],
        key: "estimate",
        width: 220,
        align: "right",
        render: (item) => renderValueColumn(item),
    };

    const columns = useMemo(() => {
        if (!headers) return [];

        const renderHeaderWithTooltip = (headerKey) => {
            const header = headers[headerKey];
            if (!header) return headerKey;

            // Kiểm tra nếu header là growth_rate thì thêm "(Đơn vị: %)"
            const labelText = headerKey.startsWith("growth_rate")
                ? `${header?.label} (Đơn vị: %)`
                : header?.label;

            return (
                <span style={{ display: "inline-flex", alignItems: "center" }}>
                    {labelText}
                    {header?.description && (
                        <OverlayTrigger
                            placement="top"
                            overlay={
                                <Tooltip id={`tooltip-header-${headerKey}`}>
                                    {header.description.split("\n").map((line, i) => (
                                        <div key={i} style={{ textAlign: "left" }}>
                                            {line}
                                        </div>
                                    ))}
                                </Tooltip>
                            }
                        >
                            <i
                                className="fas fa-info-circle fs-14 ml-2"
                                style={{ cursor: "pointer" }}
                            />
                        </OverlayTrigger>
                    )}
                </span>
            );
        };

        const baseColumns = [
            {
                title: 'Mã số',
                dataIndex: 'newCode',
                key: 'newCode',
                width: 80,
                align: 'center',
                fixed: 'left',
                render: (item) => <span className='font-weight-bolder'>{item}</span>,
            },
            {
                title: <div className="ml-8">{formatMessage({ defaultMessage: "Khoản mục" })}</div>,
                dataIndex: 'title',
                key: 'title',
                width: 350,
                align: 'left',
                fixed: 'left',
                render(item, record) {
                    const isParent = record.children?.length > 0;

                    const styleMap = {
                        1: { fontSize: 16, fontWeight: 700, marginLeft: !isParent ? 26 : 0 },
                        2: { fontSize: 14, fontWeight: 600, fontStyle: 'italic', marginLeft: !isParent ? 30 : 4 },
                        3: { fontSize: 13, fontWeight: 400, marginLeft: !isParent ? 34 : 8 },
                        4: { fontSize: 13, fontWeight: 400, fontStyle: 'italic', marginLeft: !isParent ? 38 : 12 }
                    };

                    const titleNode = (
                        <span style={styleMap[record?.level] || styleMap[1]}>
                            {item}
                        </span>
                    );

                    if (!record?.description) return titleNode;

                    return (
                        <span style={{ display: "inline-flex", alignItems: "center" }}>
                            {titleNode}
                            <OverlayTrigger
                                placement="top"
                                overlay={
                                    <Tooltip id={`tooltip-${record?.key}`}>
                                        {record?.description.split('\n').map((line, i) => (
                                            <div key={i} style={{ textAlign: "left" }}>
                                                {line}
                                            </div>
                                        ))}
                                    </Tooltip>
                                }
                            >
                                <i className="fas fa-info-circle fs-14 ml-2" style={{ cursor: "pointer" }} />
                            </OverlayTrigger>
                        </span>
                    );
                },
            },
        ];

        if (params?.time_type != 2) {
            baseColumns.push({
                title: renderHeaderWithTooltip("estimate"),
                dataIndex: ["values", "estimate"],
                key: "estimate",
                width: 220,
                align: "right",
                render: (item) => renderValueColumn(item),
            });
        }

        // các cột actual và growth
        const dynamicColumns = [
            "actual",
            "actual_M_1",
            "actual_M_2",
            "actual_M_12",
            "growth_rate_M_M_1",
            "growth_rate_M_M_12",
            "growth_rate_M_1_M_2",
        ].map((key) => ({
            title: renderHeaderWithTooltip(key),
            dataIndex: ["values", key],
            key,
            width: key.startsWith("growth_rate") ? 280 : 220,
            align: key.startsWith("growth_rate") ? "center" : "right",
            render: key.startsWith("growth_rate")
                ? (item, record) => renderGrowthColumn(item, record)
                : (item) => renderValueColumn(item),
        }));

        baseColumns.push(...dynamicColumns);

        return baseColumns;
    }, [params?.status, headers]);
    
    return (
        <Fragment>
            <div style={{ position: 'relative', marginBottom:50 }}>
                {loading && <div style={{ position: 'absolute', top: '20%', left: '50%', zIndex: 99 }}>
                    <span className="spinner spinner-primary" />
                </div>}

                <TableBasic
                    columns={columns}
                    data={dataTable}
                    loading={loading}
                    rowKey="key"
                    headerStickyTop={174}
                    enableHorizontalScroll
                    scroll={{ x: "max-content" }}
                    expandable={{
                        expandIconColumnIndex: 1,
                        expandIcon: (props) => <CustomExpandIcon {...props} />,
                        expandedRowKeys: expandedKeys,
                        onExpand: handleExpand,
                    }}
                    components={{
                        body: {
                            row: (props) => {
                                const key = props["data-row-key"];
                                const { className, record, ...rest } = props;

                                const customClass = getRowClassName(key, record);

                                return (
                                    <tr
                                        {...rest}
                                        className={`${className || ""} ${customClass}`}
                                    />
                                );
                            },
                        },
                    }}
                    summary={summary}
                />
            </div>
        </Fragment>
    )
};

export default memo(TradingReportOverviewTable);