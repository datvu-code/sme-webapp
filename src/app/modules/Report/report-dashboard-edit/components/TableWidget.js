import React from "react";
import dayjs from "dayjs";
import { useCubeQueryCustom } from "../../../../../utils/useCubeQueryCustom";
import { formatNumberToCurrency } from "../../../../../utils";

const TableWidget = ({ cubeQuery, widget }) => {
	const { data: dataCube, loading } = useCubeQueryCustom(cubeQuery);

	if (loading)
		return (
			<div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
				<span className="spinner spinner-primary" />
			</div>
		);
	if (!dataCube?.data?.length) return <div>Không có dữ liệu</div>;

	const measures = Object.keys(dataCube.annotation.measures || {});
	const dimensions = Object.keys(dataCube.annotation.dimensions || {});
	const timeDimensions = Object.keys(dataCube.annotation.timeDimensions || {});

	const hasDimension = dimensions.length > 0 || timeDimensions.length > 0;

	/* ===== Measure label map ===== */
	const measureLabelMap = {};
	widget.measure_config?.forEach((m) => {
		measureLabelMap[m.code] = m.label;
	});
	const measureUnitMap = {};
	widget.measure_config?.forEach((m) => {
	measureUnitMap[m.code] = m.unit || "";
	});

	if (!hasDimension) {
		const headers = [
			{ key: "measure", title: "Tên chỉ số" },
			{ key: "value", title: "Giá trị" },
		];

		const rowData = dataCube.data[0] || {};

		const rows = measures.map((measureKey) => ({
			measure:
				measureLabelMap[measureKey] ||
				dataCube.annotation.measures?.[measureKey]?.shortTitle ||
				measureKey,
			value: formatNumberToCurrency(rowData[measureKey]),
			unit: measureUnitMap[measureKey] || ''
		}));
		return (
			<div style={containerStyle}>
				{/* Header */}
				<div style={{ ...headerStyle, gridTemplateColumns: "1fr 1fr" }}>
					{headers.map((h) => (
						<div key={h.key } style={{
							textAlign: h.key === "measure" ? "left" : "right",
						  }}>{h.title}</div>
					))}
				</div>

				{/* Body */}
				<div style={bodyStyle}>
					{rows.map((row, i) => (
						<div
							key={i}
							style={{ ...rowStyle, gridTemplateColumns: "1fr 1fr" }}
						>
							<div>{row.measure}</div>
							<div style={{ textAlign: "right" }}>{row?.unit == '%' ? row.value*100 : row.value}{row?.unit}</div>
						</div>
					))}
				</div>
			</div>
		);
	}

	const columnHeaders = [...dimensions, ...timeDimensions].map((key) => ({
		key,
		title:
			dataCube.annotation.dimensions?.[key]?.shortTitle ||
			dataCube.annotation.timeDimensions?.[key]?.shortTitle ||
			key,
	}));

	const headers = [
		{ key: "__measure", title: "Tên chỉ số" },
		...columnHeaders,
	];

	const rows = measures.map((measureKey) => {
		const row = {
			__measure:
				measureLabelMap[measureKey] ||
				dataCube.annotation.measures?.[measureKey]?.shortTitle ||
				measureKey,
		};

		columnHeaders.forEach((col) => {
			const found = dataCube.data.find(
				(d) => d[col.key] !== undefined && d[col.key] !== null
			);

			let value = found?.[measureKey];
			let unit = measureUnitMap?.[measureKey];

			row[col.key] = `${unit == '%' ? formatNumberToCurrency(value*100) : formatNumberToCurrency(value)}${unit}`;
		});

		return row;
	});

	return (
		<div style={containerStyle}>
			{/* Header */}
			<div
				style={{
					...headerStyle,
					gridTemplateColumns: `repeat(${headers.length}, 1fr)`,
				}}
			>
				{headers.map((h) => (
					<div key={h.key} style={{
						textAlign: h.key === "__measure" ? "left" : "right",
					  }}>{h.title}</div>
				))}
			</div>

			{/* Body */}
			<div style={bodyStyle}>
				{rows.map((row, i) => (
					<div
						key={i}
						style={{
							...rowStyle,
							gridTemplateColumns: `repeat(${headers.length}, 1fr)`,
						}}
					>
						{headers.map((h) => (
							<div
								key={h.key}
								style={{
									textAlign: h.key === "__measure" ? "left" : "right",
								}}
							>
								{row[h.key]}
							</div>
						))}
					</div>
				))}
			</div>
		</div>
	);
};

export default TableWidget;

/* ===== Styles ===== */
const containerStyle = {
	height: "100%",
	display: "flex",
	flexDirection: "column",
	background: "#fff",
	borderRadius: 8,
	overflow: "hidden",
};

const headerStyle = {
	background: "#f3f4f6",
	fontWeight: 600,
	display: "grid",
	padding: "10px 16px",
	borderBottom: "1px solid #e5e7eb",
};

const bodyStyle = {
	flex: 1,
	overflowY: "auto",
};

const rowStyle = {
	display: "grid",
	padding: "8px 16px",
	borderBottom: "1px solid #f0f0f0",
};
