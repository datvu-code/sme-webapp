import React, { Fragment, memo, useMemo, useState, useCallback, useEffect } from "react";
import queryString from "querystring";
import { useHistory, useLocation } from "react-router-dom";
import Select from "react-select";
import { useIntl } from "react-intl";
import op_connector_channels from "../../../../../graphql/op_connector_channels";
import { useMutation, useQuery } from "@apollo/client";
import makeAnimated from "react-select/animated";
import DatePicker from 'rsuite/DatePicker'
import { DATE_TYPE_OPTIONS, ORDER_TYPE_OPTIONS, COMPARE_TYPE_OPTIONS, STATUS_ORDER, TIME_PIVOT_OPTION } from "../TradingReportHelper";
import _, { omit } from "lodash";
import dayjs from "dayjs";
import { saveAs } from "file-saver";
import { useElementOnScreen } from "../../../../../hooks/useElementOnScreen";
import clsx from "clsx";
import mutate_CfExportOverviewFinanceReport from "../../../../../graphql/mutate_ cfExportOverviewFinanceReport";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import { useToasts } from "react-toast-notifications";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import mutate_cfExportFinanceReportV2 from "../../../../../graphql/mutate_cfExportFinanceReportV2";
import Card from "@/ui/common/Card";
import { ReSelectStandalone, Button, Checkbox } from "@/ui/common";
import { RadioGroupStandalone } from "@/ui/common/RadioGroup";
import useTrackingGA4 from '../../../../../hooks/useTrackingGA4';

const animatedComponents = makeAnimated();
const MAX_COLUMN_CHART = 14;

const OPTIONS_VIEW = [
	{
		value: "finance",
		label: "Xem theo hướng tài chính",
	},
	{
		value: "operation",
		label: "Xem theo hướng vận hành",
	},
];

const TradingReportOverviewFilter = ({ currentChannel, channelsActive, loadingChannels, variables, optionsStores, currentStore, hideZeroRows, setHideZeroRows }) => {
	console.log("currentStore", currentStore)
	const location = useLocation();
	const history = useHistory();
	const { formatMessage } = useIntl();
	const { addToast } = useToasts();
	const { trackExport } = useTrackingGA4('pnl_report');
	const params = queryString.parse(location.search.slice(1, 100000));
	const [containerRef, isVisible] = useElementOnScreen({
		root: null,
		rootMargin: "0px",
		threshold: 1.0,
	});

	const [currentDateTime, setCurrentDateTime] = useState(new Date());

	const [cfExportOverviewFinanceReport, { loading: loadingCfExportOverviewFinanceReport }] = useMutation(mutate_cfExportFinanceReportV2);
	const selectedStoreForTracking = useMemo(() => {
		const storeNames = currentStore
			.map((store) => store?.label)
			.filter(Boolean)
			.join(",");
		const storeIds = currentStore
			.map((store) => store?.value)
			.filter((value) => value !== undefined && value !== null)
			.join(",");

		return {
			storeName: storeNames || null,
			storeId: storeIds || null,
		};

	}, [currentStore]);

	const disabledFutureDate = useCallback((date) => {
		const unixDate = dayjs(date).unix();
		const today = dayjs()
			.endOf("month")
			.unix();

		return unixDate >= today;
	}, []);

	useMemo(() => {
		if (!params?.from_date || !params?.to_date) return;

		// let rangeTimeConvert = [params?.from_date, params?.to_date]?.map((_range) => new Date(_range * 1000));
		// setCurrentDateRangeTime(rangeTimeConvert);
	}, [params?.from_date, params?.to_date]);

	useEffect(() => {
		if (params?.time) {
			setCurrentDateTime(new Date(params.time * 1000));
		}
	}, [params?.time]);

	const onExportOverviewFinanceReport = useCallback(async () => {
		try {
			const { data } = await cfExportOverviewFinanceReport({
				variables,
			});

			const isSuccess = !!data?.cfExportFinanceReportV2?.success;
			const apiMessage = data?.cfExportFinanceReportV2?.message || null;

			if (isSuccess) {
				const nameFileExport = `BCKD_${dayjs(currentDateTime)
					.format("MM/YYYY")
					.replaceAll("/", "")}.xlsx`;
				saveAs(data?.cfExportFinanceReportV2?.link, nameFileExport);
				trackExport({
					action: 'Xuất file',
					status: 'success',
					error_message: null,
					store_name: selectedStoreForTracking.storeName,
					store_id: selectedStoreForTracking.storeId,
				});
				addToast(formatMessage({ defaultMessage: "Xuất file thành công" }), {
					appearance: "success",
				});
			} else {
				trackExport({
					action: 'Xuất file',
					status: 'error',
					error_message: apiMessage,
					store_name: selectedStoreForTracking.storeName,
					store_id: selectedStoreForTracking.storeId,
				});
				addToast(formatMessage({ defaultMessage: "Xuất file thất bại" }), {
					appearance: "error",
				});
			}
		} catch (err) {
			trackExport({
				action: 'Xuất file',
				status: 'error',
				error_message: err?.message || null,
				store_name: selectedStoreForTracking.storeName,
				store_id: selectedStoreForTracking.storeId,
			});
			addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra, xin vui lòng thử lại" }), {
				appearance: "error",
			});
		}
	}, [variables, cfExportOverviewFinanceReport, currentDateTime, selectedStoreForTracking, addToast, formatMessage, trackExport]);

	return (
		<>
			<Card>
				<div ref={containerRef}></div>
				<LoadingDialog show={loadingCfExportOverviewFinanceReport} />
				<div className={clsx(!isVisible && "filter-report-fixed-top")}>
					<div className={clsx("row align-items-center", !isVisible ? "mt-2 mb-4" : "mb-4")}>
						<div className="col-4">
							<div className="row d-flex align-items-center">
								<div className="col-3 pr-0">
									<span className="mr-4">{formatMessage({ defaultMessage: "Thời gian" })}</span>
								</div>
								<div className="col-9 pl-0">
									<DatePicker
										value={currentDateTime}
										className="date-select-options"
										format="MM/yyyy"
										placeholder={'MM/YYYY'}
										onChange={(values) => {
											setCurrentDateTime(values);
											if (!!values) {
												history.push(
													`${location.pathname}?${queryString.stringify({
														...params,
														page: 1,
														time: dayjs(values).unix()
													})}`
												);
											} else {
												history.push(`${location.pathname}?${queryString.stringify(_.omit({ ...params }, ["time"]))}`);
											}
										}}
										disabledDate={disabledFutureDate}
										style={{ width: "100%", scrollbarGutter: 'stable' }}
									/>
								</div>
							</div>
						</div>
						<div className="col-8 d-flex align-items-center">
							<RadioGroupStandalone
								label={formatMessage({ defaultMessage: "Mốc thời gian tổng hợp" })}
								name="time_type"
								value={Number(params?.time_type ?? 1)}
								options={TIME_PIVOT_OPTION}
								className="d-flex align-items-center mb-0"
								itemClassname="ml-4"
								isCustom
								onChange={(value) => {
									history.push(
										`${location.pathname}?${queryString.stringify({
										...params,
										time_type: value,
										})}`
									);
								}}
							/>
						</div>
					</div>
					<div className="row">
						<div className="col-4" style={{ zIndex: 9 }}>
							<div className="row align-items-center">
								<div className="col-3 pr-0">
									<span>
										{formatMessage({ defaultMessage: "Sàn" })}
									</span>
								</div>

								<div className="col-9 pl-0">
									<ReSelectStandalone
										options={channelsActive}
										className="select-report-custom"
										placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
										isClearable
										isMulti
										value={currentChannel}
										isLoading={loadingChannels}
										formatOptionLabel={(option, labelMeta) => {
											return <div className="d-flex align-items-center">
												{!!option?.logo && <img src={option?.logo} alt="" style={{ width: 15, height: 15, marginRight: 8 }} />}
												{option?.label}
											</div>
										}}
										hideBottom
										onChange={(values) => {
										const channelsPush =
											values?.length > 0
											? _.map(values, "value").join(",")
											: undefined;

										history.push(
											`${location.pathname}?${queryString.stringify(
											omit(
												{
												...params,
												channels: channelsPush,
												},
												["stores"]
											)
											)}`.replaceAll("%2C", ",")
										);
										}}
									/>
								</div>
							</div>
						</div>
						<div className="col-4">
							<div className="d-flex align-items-center">
								<span className="mr-4" style={{ minWidth: "fit-content" }}>
									{formatMessage({ defaultMessage: "Gian hàng" })}
								</span>
								<ReSelectStandalone
									options={optionsStores}
									className="select-report-custom"
									placeholder="Tất cả"
									components={animatedComponents}
									isClearable
									isMulti
									value={currentStore}
									onChange={(values) => {
										const storePush = values?.length > 0 ? _.map(values, "value")?.join(",") : undefined;

										history.push(
											`${location.pathname}?${queryString.stringify({
												...params,
												stores: storePush,
											})}`.replaceAll("%2C", ",")
										);
									}}
									formatOptionLabel={(option, labelMeta) => {
										return <div className="d-flex align-items-center">
											{!!option?.logo && <img src={option?.logo} alt="" style={{ width: 15, height: 15, marginRight: 8 }} />}
											{option?.label}
										</div>
									}}
									hideBottom
								/>
							</div>
						</div>
						<div className="col-4">
							<div className="row d-flex align-items-center">
								<div className="col-4 pr-0">
									<span className="mr-4" style={{ float: "right" }}>
										{formatMessage({ defaultMessage: "Trạng thái đơn" })}
									</span>
								</div>
								<div className="col-8 pl-0" style={{ zIndex: 90 }}>
									<ReSelectStandalone
										placeholder={formatMessage({ defaultMessage: "Hoàn thành" })}
										isClearable
										value={
											STATUS_ORDER.find(
												(_option) => (params?.order_type || "completed") === _option?.value
											) || null
											}
										onChange={(value) => {
											history.push(
												`${location.pathname}?${queryString.stringify({
												...params,
												order_type: value?.value,
												})}`
											);
										}}
										formatOptionLabel={(option) => <div>{option?.label}</div>}
										options={STATUS_ORDER}
									/>
								</div>
							</div>
						</div>
					</div>
				</div>
			</Card>
			<Card
				className='tw-mt-4'
				isCardInline
			>
				<div className="tw-flex tw-items-center tw-justify-between">
					<Checkbox
						isSelected={hideZeroRows}
						onChange={(e) => setHideZeroRows(e.target.checked)}
						title={formatMessage({ defaultMessage: "Ẩn các dòng có giá trị dữ liệu bằng 0" })}
					/>
					<div className="tw-flex tw-items-center tw-gap-2">
						<span className='tw-font-semibold'>{formatMessage({ defaultMessage: "Đơn vị: VNĐ" })}</span>
						<AuthorizationWrapper keys={["finance_trading_report_export"]}>
							<Button
								onClick={onExportOverviewFinanceReport}
								variant="secondary"
							>
								{formatMessage({ defaultMessage: "Xuất file" })}
							</Button>
						</AuthorizationWrapper>
					</div>
				</div>
			</Card>
		</>
	);
};

export default memo(TradingReportOverviewFilter);
