import React, { useEffect, useMemo } from "react";
import { useCubeQueryCustom } from "../../../../../utils/useCubeQueryCustom";
import { filter, omit } from "lodash";
import dayjs from "dayjs";
import { formatNumberToCurrency } from "../../../../../utils";
import { formatBMK } from "../helpers";

export default function OverviewCard({ title = "Biểu đồ", cubeQuery, dimension, measures, setCurrentWidget = null, widget, valueLastRangeTime }) {
	const { data: dataCube, loading, error } = useCubeQueryCustom(omit(cubeQuery, ['dimensions']));
	const { data: dataLastRange } = useCubeQueryCustom(omit({
		...cubeQuery,
		filters: cubeQuery?.filters?.map(item => {
			if (item?.operator == 'inDateRange') {
				if (!valueLastRangeTime?.length) {
					const [start, end] = widget?.last_range_time?.length ? widget?.last_range_time?.map((date) => dayjs(date).format("YYYY-MM-DD")) : [];
					return {
						...item,
						values: [start, end]
					}
				} else {
					const [start, end] = valueLastRangeTime?.map((date) => dayjs(date).format("YYYY-MM-DD"));
					return {
						...item,
						values: [start, end]
					}
				}
				
			}
			return item
		})
	}, ['dimensions']));

	useEffect(() => {
		if (!!dataCube && !!setCurrentWidget) {
			setCurrentWidget(prev => ({
				...prev,
				dataWidget: dataCube
			}))
		}
	}, [dataCube])

	const getMeasureConfig = (measureCode) => {
		return widget?.measure_config?.find(m => m.code == measureCode?.[0]);
	};

	const data = useMemo(() => {
		if (!dataCube || !dataCube?.data?.length) return null;

		const row = dataCube?.data[0];

		const rawValue = row?.[measures];

		const value = rawValue ? Number(rawValue) : 0;

		const measureConfig = getMeasureConfig(measures);
		const unit = measureConfig?.unit || "";

		const name = title;
		let change = 0
		if (!!dataLastRange || !!dataLastRange?.data?.length) {
			const lastRow = dataLastRange?.data[0];

			const lastRawData = lastRow?.[measures];
			const lastValue = lastRawData ? Number(lastRawData) : 0;
			if (lastRawData != 0) {
				change = ((value - lastValue) / lastValue) * 100;
			} else {
				change = null
			}
		}
		return {
			name,
			value,
			change,
			unit
		};
	}, [dataCube, dimension, measures, title, dataLastRange]);

	const cardStyle = {
		padding: "20px",
		display: "flex",
		flexDirection: "column",
		alignItems: "flex-start",
		gap: '20px',
		justifyContent: "center",
		height: "100%",
	};

	const valueStyle = {
		fontSize: "14px",
		fontWeight: "700",
		color: "#333",
	};

	const nameStyle = {
		fontSize: "14px",
		color: "#666",
		marginBottom: "6px",
		fontWeight: 'bold'
	};

	if (loading) {
		return (
			<div style={cardStyle}>
				<div style={nameStyle}>{title}</div>
				<div style={{ color: "#999", display: "flex", alignItems: "center", gap: 10 }}>
					<span className="spinner spinner-primary" />
				</div>
			</div>
		);
	}

	if (error || !data) {
		return (
			<div style={cardStyle}>
				<div style={nameStyle}>{title}</div>
				<div style={{ color: "#999" }}>Không có dữ liệu</div>
			</div>
		);
	}

	return (
		<div style={cardStyle}>
			<div style={nameStyle}>{data.name}</div>
			<div style={valueStyle}>
				{data?.unit == '%' ? formatNumberToCurrency(data.value * 100) : formatNumberToCurrency(data.value)}
				{data?.unit}
			</div>
			<div
				style={{
					color: data.change === null ? "#000" : data.change >= 0 ? "green" : "red",
					fontSize: "12px",
					fontWeight: "500"
				}}
			>
				{data.change === null
					? "--"
					: `${data.change >= 0 ? "▲" : "▼"} ${formatNumberToCurrency(data.change)}%`
				}{" "}
				so với kỳ trước
			</div>

		</div>
	);
}
