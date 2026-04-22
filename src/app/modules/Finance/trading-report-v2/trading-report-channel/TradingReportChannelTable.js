import React, { Fragment, memo, useCallback, useMemo, useRef, useState, useEffect } from "react";
import Table from "rc-table";
import "rc-table/assets/index.css";
import { formatNumberToCurrency } from "../../../../../utils";
import { OverlayTrigger, Popover, Tooltip } from "react-bootstrap";
import { useIntl } from "react-intl";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import _ from "lodash";
import { useQuery } from "@apollo/client";
import query_cfGetFinanceReportByChannel from "../../../../../graphql/query_cfGetFinanceReportByChannel";
import { TableBasic } from "../../../../../ui/common/TableBasic";
import { CustomExpandIcon } from "../components/CustomExpandIcon";

const CHANNEL_COLOR_MAP = {
	tiktok: "#f5f5f5",
	shopee: "#fff3e8",
	lazada: "#eef6ff",
	tts: "#f5f5f5"
};

function buildTree(rows) {
	const map = {};
	const roots = [];

	rows.forEach((row) => {
		map[row?.key] = { ...row, children: [] };
	});

	rows.forEach((row) => {
		if (row?.parent_key && map[row?.parent_key]) {
			map[row?.parent_key]?.children?.push(map[row?.key]);
		} else {
			roots.push(map[row?.key]);
		}
	});

	return roots;
}

const renderRatio = (ratio) => {
    if (typeof ratio !== "number") return "--";

    return (
        <span className="font-weight-bolder">
            {formatNumberToCurrency(ratio)}
        </span>
    );
};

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

const isRowVisible = (row) => {
    if (!row?.values) return false;

    // Kiểm tra tất cả giá trị số trong row.values
    const allValues = Object.values(row.values).map(val => {
        if (val?.value != null) return val.value;
        return 0;
    });

    // Nếu tất cả = 0, ẩn
    return allValues.some(v => v !== 0);
};

const filterZeroRows = (nodes) => {
    if (!nodes || nodes.length === 0) return [];

    return nodes
        .map(node => {
            const children = node.children?.length ? filterZeroRows(node.children) : [];

            if (isRowVisible(node) || children.length > 0) {
                return { ...node, children };
            }
            console.log("Filtered out node:", node?.key);
            return null;
        })
        .filter(Boolean);
};

const TradingReportChannelTable = ({ listChannelCode, optionsStores, variables, hideZeroRows }) => {
	const { formatMessage } = useIntl();
	const [selectedStores, setSelectedStores] = useState([]);
	const [selectedStoresTemp, setSelectedStoresTemp] = useState([]);

	const [expandedKeys, setExpandedKeys] = useState([]);

	const { data: cfGetFinanceReportByChannel, loading } = useQuery(query_cfGetFinanceReportByChannel, {
		variables,
		fetchPolicy: "cache-and-network",
	});

	const { dataTable, summaryRow } = useMemo(() => {
		const rows = cfGetFinanceReportByChannel?.cfGetFinanceReportByChannel?.data?.rows;
		if (!rows) return { dataTable: [], summaryRow: null };

		const summary = rows.find(r => r.key === "total_accounting_profit_before_tax");
		const normalRows = rows.filter(r => r.key !== "total_accounting_profit_before_tax");

		// BƯỚC 1: Dựng cây đầy đủ
		const fullTree = buildTree(normalRows);

		// BƯỚC 2: Đánh số (mapRows) trên cây đầy đủ để giữ nguyên mã số nghiệp vụ
		const mapRows = (nodes, prefix = "", level = 1) => {
			return nodes.map((node, index) => {
				const number = index + 1;
				const formattedNumber = prefix === "" ? number.toString().padStart(2, "0") : number.toString();
				
				const normalizedPrefix = prefix ? prefix.split(".").map((seg, i) => (i === 0 ? seg.replace(/^0+/, "") : seg)).join(".") : "";
				const newCode = normalizedPrefix ? `${normalizedPrefix}.${formattedNumber}` : formattedNumber;

				return {
					...node,
					newCode,
					level,
					title: node?.label || node.key,
					children: node.children?.length ? mapRows(node.children, newCode, level + 1) : [],
				};
			});
		};

		const treeWithCodes = mapRows(fullTree);

		const finalDataTable = hideZeroRows ? filterZeroRows(treeWithCodes) : treeWithCodes;

		return {
			dataTable: finalDataTable,
			summaryRow: summary,
		};
	}, [cfGetFinanceReportByChannel, hideZeroRows]);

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

	const summary = () => {
		if (!summaryRow) return null;

		// Lấy các cột động thực sự đang hiển thị (loại bỏ 3 cột đầu cố định)
		const visibleDynamicCols = visibleColumns.filter(
			col => !["newCode", "title", "actual"].includes(col.key)
		);

		return (
			<Table.Summary fixed="bottom">
				<Table.Summary.Row className="row-yellow" style={{ fontWeight: 700 }}>
					{/* 1. Cột Mã số */}
					<Table.Summary.Cell index={0} align="center">
						<span>10</span>
					</Table.Summary.Cell>

					{/* 2. Cột Khoản mục */}
					<Table.Summary.Cell index={1}>
						<span style={{ marginLeft: 24 }}>{summaryRow?.label}</span>
					</Table.Summary.Cell>

					{/* 3. Cột TOTAL (actual) */}
					<Table.Summary.Cell index={2} align="right">
						{renderValueColumn(summaryRow?.values?.total)}
					</Table.Summary.Cell>

					{/* 4. Các cột động (Channel và Store đã lọc) */}
					{visibleDynamicCols.map((col, index) => {
						if (!col.children) return null;

						return col.children.map((child, childIdx) => {
							const key = col.key;
							const data = summaryRow?.values?.[key];

							// Giá trị (VNĐ)
							if (childIdx === 0) {
								return (
									<Table.Summary.Cell key={`${key}-value-${index}`} align="right">
										{renderValueColumn(data)}
									</Table.Summary.Cell>
								);
							}

							// Tỷ lệ (%)
							return (
								<Table.Summary.Cell key={`${key}-ratio-${index}`} align="right">
									{typeof data?.ratio === "number"
										? formatNumberToCurrency(data.ratio)
										: "--"}
								</Table.Summary.Cell>
							);
						});
					})}
				</Table.Summary.Row>
			</Table.Summary>
		);
	};

	const renderValueColumn = (item) => {
		if (!item || typeof item.value !== "number") {
			return <span className="font-weight-bold">--</span>;
		}

		const { value } = item;

		return <span className="font-weight-bolder text-dark">{formatNumberToCurrency(value)}</span>;
	};

	const groupStores = useMemo(() => {
		const grouped = _.groupBy(optionsStores, (store) => store?.connector_channel_code);

		const result = {};

		Object.entries(grouped).forEach(([channel, stores]) => {
			result[channel] = stores.map((s) => ({
				id: Number(s?.id),
				name: s?.name,
			}));
		});

		return result;
	}, [optionsStores]);

	const buildPopupStore = useCallback(
		(channel) => {
			const stores =
				groupStores[channel]?.map((store) => ({
					label: store?.name,
					value: store?.id,
				})) || [];

			return (
				<Popover className="mt-2" style={{ minWidth: 280 }}>
					<Popover.Title className="p-3" as="h6">
						{formatMessage({ defaultMessage: "Chọn gian hàng" })}
					</Popover.Title>
					<Popover.Content>
						<div className="d-flex flex-column">
							<div className="d-flex flex-column">
								{stores?.map((_op) => {
									const isSelected = selectedStoresTemp?.some((value) => value === _op?.value);
									return (
										<label style={{ cursor: "pointer" }} key={`op-${_op?.value}`} className="checkbox checkbox-primary mb-4 mr-4 d-flex align-items-center">
											<input
												type="checkbox"
												value={_op?.value}
												checked={isSelected}
												onChange={() => {
													if (isSelected) {
														setSelectedStoresTemp((store) => store?.filter((prev) => prev != _op?.value));
													} else {
														setSelectedStoresTemp((store) => store?.concat(_op?.value));
													}
												}}
											/>
											<span></span>
											&ensp;
											<img src={toAbsoluteUrl(`/media/logo_${channel}.png`)} style={{ width: 20, height: 20, objectFit: "contain" }} />
											&ensp;
											{_op.label}
										</label>
									);
								})}
							</div>
							<div className="d-flex justify-content-end">
								<button
									className="btn btn-primary"
									onClick={() => {
										setSelectedStores(selectedStoresTemp);
										document.body.click();
									}}
								>
									{formatMessage({ defaultMessage: "Đồng ý" })}
								</button>
							</div>
						</div>
					</Popover.Content>
				</Popover>
			);
		},
		[groupStores, selectedStores, selectedStoresTemp]
	);

	const buildChannelColumns = (channel) => {
		const stores = groupStores[channel] || [];

		const channelColumn = {
			title: (
				<OverlayTrigger
					rootClose
					trigger="click"
					placement="bottom"
					overlay={buildPopupStore(channel)}
					onExit={() => setSelectedStoresTemp(selectedStores)}
				>
					<div className="cursor-pointer">
						<span className="">{channel.toUpperCase()}</span>
						<span style={{ marginLeft: "8px" }}>
							<i className="fas fa-chevron-right text-dark" style={{ fontSize: "0.9rem" }} />
						</span>
					</div>
				</OverlayTrigger>
			),
			key: channel,
			align: "left",
			children: [
				{
					title: formatMessage({ defaultMessage: "Giá trị (VNĐ)" }),
					dataIndex: ["values", channel],
					width: 120,
					align: "right",
					render: renderValueColumn
				},
				{
					title: formatMessage({ defaultMessage: "Tỷ lệ (%)" }),
					dataIndex: ["values", channel, "ratio"],
					width: 120,
					align: "right",
					render: (item) => renderRatio(item)
				}
			]
		};

		const storeColumns = stores.map((store) => ({
			title: (
				<div className="tw-flex tw-items-center">
					<img
						src={toAbsoluteUrl(`/media/logo_${channel}.png`)}
						style={{ width: 20, height: 20 }}
					/>
					<span className="ml-2">{store?.name}</span>
				</div>
			),
			key: `store_${store?.id}`,
			align: "left",

			onCell: () => ({
				style: {
					background: CHANNEL_COLOR_MAP[channel] || "#fafafa"
				}
			}),

			children: [
				{
					title: formatMessage({ defaultMessage: "Giá trị (VNĐ)" }),
					width: 120,
					align: "right",
					render: (_, record) => {
						const data = record?.values?.[`store_${store?.id}`];
						if (!data) return "--";
						return renderValueColumn(data);
					},
				},
				{
					title: formatMessage({ defaultMessage: "Tỷ lệ (%)" }),
					width: 120,
					align: "right",
					render: (_, record) => {
						const ratio = record?.values?.[`store_${store?.id}`]?.ratio;
						return renderRatio(ratio);
					},
				}
			]
		}));

		return [channelColumn, ...storeColumns];
	};

	const dynamicColumns = useMemo(() => {
		// Lấy dữ liệu thô từ API để check cột nào có dữ liệu
		const rawRows = cfGetFinanceReportByChannel?.cfGetFinanceReportByChannel?.data?.rows || [];

		return listChannelCode
			.filter(channel =>
				// Check trên rawRows (chưa bị ẩn dòng 0) 
				// để đảm bảo cột luôn xuất hiện nếu API có trả về dữ liệu cho kênh đó
				rawRows.some(r => r?.values?.[channel])
			)
			.flatMap(channel => buildChannelColumns(channel));
	}, [listChannelCode, cfGetFinanceReportByChannel, groupStores, buildChannelColumns]);

	const columns = useMemo(() => {
		const dataColums = _.flatten([
			{
				title: formatMessage({ defaultMessage: "Mã số" }),
				dataIndex: "newCode",
				key: "newCode",
				align: "center",
				width: 90,
				render: (item, record) => {
					return <span className="font-weight-bolder">{item}</span>;
				},
			},
			{
				title: <div className="ml-8">{formatMessage({ defaultMessage: "Khoản mục" })}</div>,
				dataIndex: "title",
				key: "title",
				align: "left",
				fixed: 'left',
				width: 350,
				render(item, record) {
					const isParent = record.children?.length > 0;

					const styleMap = {
						1: { fontSize: 16, fontWeight: 700, marginLeft: !isParent ? 26 : 0 },
						2: { fontSize: 14, fontWeight: 600, fontStyle: "italic", marginLeft: !isParent ? 30 : 4 },
						3: { fontSize: 13, fontWeight: 400, marginLeft: !isParent ? 34 : 8 },
						4: { fontSize: 13, fontWeight: 400, fontStyle: "italic", marginLeft: !isParent ? 38 : 12 },
					};

					const titleNode = (
						<span style={styleMap[record?.level] || styleMap[1]}>
							{item}
						</span>
					);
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
					)
				},
			},
			{
				title: formatMessage({ defaultMessage: "Giá trị (VNĐ)" }),
				dataIndex: ["values", "total"],
				key: "actual",
				width: 130,
				align: "right",
				render: (item) => renderValueColumn(item),
			},
			...dynamicColumns
		]);

		return dataColums;
	}, [dynamicColumns]);

	const visibleColumns = useMemo(() => {
		return columns?.filter((clm) => {
			if (["newCode", "title", "actual"].includes(clm.key)) return true;
			if (listChannelCode.includes(clm?.key)) return true;
			return selectedStores?.some((storeId) => `store_${storeId}` === clm.key);
		});
	}, [columns, selectedStores, listChannelCode]);

	console.log(dataTable)

	return (
		<Fragment>
			<TableBasic
				columns={columns?.filter((clm) => {
					// 1. Giữ lại các cột cố định (Mã số, Khoản mục, Tổng giá trị)
					if (["newCode", "title", "actual"].includes(clm.key)) return true;
					
					// 2. Giữ lại các cột Channel (shopee, tiktok, lazada...)
					if (listChannelCode.includes(clm?.key)) return true;

					// 3. Chỉ hiển thị cột store nếu key của nó (store_123) nằm trong selectedStores
					return selectedStores?.some((storeId) => `store_${storeId}` === clm.key);
				})}
				rowKey="key"
				data={dataTable}
				loading={loading}
				headerSticky
				enableHorizontalScroll={true}
				expandable={{
					expandIconColumnIndex: 1,
					expandIcon: (props) => <CustomExpandIcon {...props} />,
					expandedRowKeys: expandedKeys,
					onExpand: (expanded, record) => {
						setExpandedKeys(prev =>
							expanded
								? [...prev, record.key]
								: prev.filter(k => k !== record.key)
						);
					},
				}}
				components={{
					body: {
						row: (props) => {
							const key = props["data-row-key"] || props.record?.key;
							const { className, ...rest } = props;

							const customClass = getRowClassName(key, props.record);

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
		</Fragment >
	);
};

export default memo(TradingReportChannelTable);
