import React, { useMemo, useState, useEffect } from "react";
import { useToasts } from "react-toast-notifications";
import queryString from "querystring";
import { useHistory, useLocation } from "react-router-dom";
import { useIntl } from "react-intl";
import Select from "react-select";
import DateRangePicker from "rsuite/DateRangePicker";
import _ from "lodash";
import dayjs from "dayjs";
import {
    SEARCH_OPTIONS_TIME_TYPE,
    SEARCH_OPTIONS,
    SEARCH_OPTIONS_PLACEHOLDER,
    TRANSACTION_STATUS_OPTIONS,
    TRANSACTION_DIFF_MONEY_OPTIONS,
} from "../constant";
import Card from "@/ui/common/Card"
import { Tab, ReSelectStandalone, Input, Tooltip, Button } from "@/ui/common";

export default function ManageTransactionFilter({ dataStore, dataListLinkedBank }) {
	const { formatMessage } = useIntl();
	const location = useLocation();
	const history = useHistory();
	const params = queryString.parse(location.search.slice(1, 100000));
	const { addToast } = useToasts();
	const [inputValue, setInputValue] = useState(params.q || "");
	const [valueRangeTime, setValueRangeTime] = useState([]);

	const [currentStore, optionsStore] = useMemo(() => {
		let _options =
			dataStore?.sc_stores?.map((_store) => {
				let _channel = dataStore?.op_connector_channels?.find((_ccc) => _ccc?.code == _store?.connector_channel_code);
				return {
					label: _store?.name,
					value: _store?.id,
					logo: _channel?.logo_asset_url,
				};
			}) || [];

		let _current =
			_options.filter((_store) =>
				params?.store
					?.split(",")
					?.map((item) => +item)
					?.includes(_store?.value)
			) || [];
		return [_current, _options];
	}, [dataStore, params?.store]);

	const [currentBank, bankOptions] = useMemo(() => {
		const dataList = dataListLinkedBank?.pGetListLinkedBank?.data?.filter(Boolean) || [];

		const _options = dataList?.map((_bank) => ({
			value: _bank?.id,
			label: `${_bank?.bank?.short_name} - ${_bank?.account_number} - ${_bank?.account_name}`,
			logo: _bank?.bank?.logo,
		}));

		const _current = params?.bank_account_id?.length > 0 ? _options?.filter((_opt) => params?.bank_account_id.split(",").includes(_opt.value?.toString())) : [];
		return [_current, _options];
	}, [dataListLinkedBank, params?.bank_account_id]);

	const disabledFutureDate = (date) => {
		const unixDate = dayjs(date).unix();
		const today = dayjs()
			.endOf("day")
			.unix();
		return unixDate > today;
	};

	useEffect(() => {
		const todayRange = [
			dayjs().startOf("day").toDate(),
			dayjs().endOf("day").toDate(),
		];
		if (!params?.gt || !params?.lt) {
			setValueRangeTime(todayRange);
		} else {
			setValueRangeTime([new Date(params?.lt * 1000),new Date(params?.gt * 1000)])
        }
	}, [params?.gt, params?.lt]);

    useEffect(() => {
        setInputValue(params?.q || '')
    }, [params?.q])

	return (
		<>
		<Card>
			<div className="row mb-4 d-flex align-items-center">
				<div className="col-3 pr-0">
					<ReSelectStandalone
						isFilter
						hideBottom
						className="w-100 custom-select-warehouse"
						// theme={(theme) => ({
						// 	...theme,
						// 	borderRadius: 0,
						// 	colors: {
						// 		...theme.colors,
						// 		primary: "#ff5629",
						// 	},
						// })}
						value={!!params?.time_type ? SEARCH_OPTIONS_TIME_TYPE.find((item) => item?.value == params?.time_type) : SEARCH_OPTIONS_TIME_TYPE[0]}
						defaultValue={SEARCH_OPTIONS_TIME_TYPE[0]}
						onChange={(value) => {
							history.push(
								`/payment/manage-transaction?${queryString.stringify({
									...params,
									page: 1,
									time_type: value?.value,
								})}`
							);
						}}
						options={SEARCH_OPTIONS_TIME_TYPE}
						formatOptionLabel={(option, labelMeta) => {
							return <div>{option?.label}</div>;
						}}
					/>
				</div>
				<div className="col-3 p-0">
					<DateRangePicker
						className="custome__style__input__date_filter"
						style={{ float: "right", width: "100%" }}
						character={" - "}
						format={"dd/MM/yyyy HH:mm"}
						value={valueRangeTime}
						disabledDate={disabledFutureDate}
						placeholder={"dd/MM/yyyy HH:mm - dd/MM/yyyy HH:mm"}
						placement={"bottomEnd"}
						onChange={(values) => {
							let queryParams = {};

							if (!!values?.length) {
								if (dayjs(values[0]).unix() > dayjs(values[1]).unix()) {
									addToast(
										formatMessage({
											defaultMessage: "Thời gian bắt đầu không được lớn hơn thời gian kết thúc",
										}),
										{ appearance: "error" }
									);
									return;
								}
								let [ltCreateTime, gtCreateTime] = [dayjs(values[0]).unix(), dayjs(values[1]).unix()];

								queryParams = {
									...params,
									gt: gtCreateTime,
									lt: ltCreateTime,
								};
								setValueRangeTime(values);
							} else {
								const todayRange = [
									dayjs().startOf("day").toDate(),
									dayjs().endOf("day").toDate(),
								];
								setValueRangeTime(todayRange);
								queryParams = _.omit({ ...params }, ["gt", "lt"]);
							}

							history.push(`/payment/manage-transaction?${queryString.stringify(queryParams)}`);
						}}
						locale={{
							sunday: "CN",
							monday: "T2",
							tuesday: "T3",
							wednesday: "T4",
							thursday: "T5",
							friday: "T6",
							saturday: "T7",
							ok: "Đồng ý",
							today: "Hôm nay",
							yesterday: "Hôm qua",
							hours: "Giờ",
							minutes: "Phút",
							seconds: "Giây",
							formattedMonthPattern: "MM/yyyy",
							formattedDayPattern: "dd/MM/yyyy",
							last7Days: "7 ngày qua",
						}}
					/>
				</div>
				{/* Filter 2 */}
				<div className="col-3" style={{ zIndex: 95 }}>
					<ReSelectStandalone
						placeholder={formatMessage({
							defaultMessage: "Gian hàng",
						})}
						isClearable
						isMulti
						// className="w-100 custom-select-warehouse"
						value={currentStore}
						options={optionsStore}
						onChange={(values) => {
							const stores = values?.length > 0 ? _.map(values, "value")?.join(",") : undefined;
							history.push(
								`/payment/manage-transaction?${queryString.stringify({
									...params,
									page: 1,
									store: stores,
								})}`.replaceAll("%2C", ",")
							);
						}}
						formatOptionLabel={(option, labelMeta) => {
							return (
								<div>
									{" "}
									<img
										src={option?.logo}
										style={{
											width: 20,
											height: 20,
											marginRight: 8,
										}}
									/>{" "}
									{option?.label}
								</div>
							);
						}}
					/>
				</div>
				{/* Filter 3 */}
				<div className="col-3" style={{ zIndex: 95 }}>
					<ReSelectStandalone
						placeholder={formatMessage({
							defaultMessage: "Chọn ngân hàng",
						})}
						isClearable
						isMulti
						// className="w-100 custom-select-warehouse"
						value={currentBank}
						options={bankOptions}
						onChange={(values) => {
							const selectedBanks = values?.length > 0 ? _.map(values, "value")?.join(",") : undefined;

							history.push(
								`/payment/manage-transaction?${queryString
									.stringify({
										...params,
										page: 1,
										bank_account_id: selectedBanks,
									})
									.replaceAll("%2C", ",")}`
							);
						}}
						formatOptionLabel={(option) => (
							<div style={{ display: "flex", alignItems: "center" }}>
								{option.logo && (
									<img
										src={option?.logo}
										alt=""
										style={{
											width: 20,
											height: 20,
											marginRight: 8,
											objectFit: "contain",
										}}
									/>
								)}
								<span>{option?.label}</span>
							</div>
						)}
					/>
				</div>
			</div>

			<div className="row">
				{/* Filter 4 */}
				<div className="col-3 pr-0" style={{ zIndex: 5 }}>
					<ReSelectStandalone
						// className="w-100"
						isFilter
						hideBottom
						// theme={(theme) => ({
						// 	...theme,
						// 	borderRadius: 0,
						// 	colors: { ...theme.colors, primary: "#ff5629" },
						// })}
						value={SEARCH_OPTIONS.find((item) => item?.value === (params?.key_type || SEARCH_OPTIONS[0]?.value))}
						options={SEARCH_OPTIONS}
						onChange={(value) => {
							history.push(
								`/payment/manage-transaction?${queryString.stringify({
									...params,
									page: 1,
									key_type: value?.value,
								})}`
							);
						}}
						formatOptionLabel={(option) => <div>{option?.label}</div>}
					/>
				</div>
				<div className="col-3 input-icon p-0" style={{ height: "fit-content" }}>
					<Input
						type="text"
						// className="form-control"
						value={inputValue}
						onChange={(e) => setInputValue(e.target.value)}
						placeholder={formatMessage(
							(SEARCH_OPTIONS_PLACEHOLDER.find(item => item.value === params?.key_type) 
							|| SEARCH_OPTIONS_PLACEHOLDER[0]
							).placeholder
						)}
						style={{
							borderRadius: 0,
							borderTopRightRadius: 4,
							borderBottomRightRadius: 4,
						}}
						leftIcon={
							<i className="flaticon2-search-1 icon-md" />
						}
						onBlur={(e) => {
							history.push(
								`/payment/manage-transaction?${queryString.stringify({
									...params,
									page: 1,
									q: e.target.value,
								})}`
							);
						}}
						onKeyDown={(e) => {
							if (e.keyCode == 13) {
								history.push(
									`/payment/manage-transaction?${queryString.stringify({
										...params,
										page: 1,
										q: e.target.value,
									})}`
								);
							}
						}}
					/>
				</div>
				<div className="col-3">
					<ReSelectStandalone
						placeholder={formatMessage({
							defaultMessage: "Trạng thái giao dịch",
						})}
						isClearable
						isMulti
						// className="w-100 custom-select-warehouse"
						value={_.filter(TRANSACTION_STATUS_OPTIONS, (option) => (params?.status || []).includes(option.value)) || []}
						options={TRANSACTION_STATUS_OPTIONS}
						onChange={(values) => {
							const selectedValues = values ? values.map((v) => v.value) : [];
							if (!values || values.length === 0) {
								history.push(`/payment/manage-transaction?${queryString.stringify(_.omit(params, ["status"])).replaceAll("%2C", ",")}`);
								return;
							}
							history.push(
								`/payment/manage-transaction?${queryString
									.stringify({
										...params,
										page: 1,
										status: selectedValues.join(","),
									})
									.replaceAll("%2C", ",")}`
							);
						}}
						formatOptionLabel={(option) => <div>{option.label}</div>}
					/>
				</div>
				<div className="col-3">
					<ReSelectStandalone
						placeholder={formatMessage({
							defaultMessage: "Chênh lệch tiền",
						})}
						isClearable
						// className="w-100 custom-select-warehouse"
						value={TRANSACTION_DIFF_MONEY_OPTIONS.find((option) => option.value === Number(params?.is_payment_missmatch)) || null}
						options={TRANSACTION_DIFF_MONEY_OPTIONS}
						onChange={(selected) => {
							if (!selected) {
								history.push(`/payment/manage-transaction?${queryString.stringify(_.omit(params, ["is_payment_missmatch"]))}`);
								return;
							}

							history.push(
								`/payment/manage-transaction?${queryString.stringify({
									...params,
									page: 1,
									is_payment_missmatch: selected?.value,
								})}`
							);
						}}
						formatOptionLabel={(option) => <div>{option.label}</div>}
					/>
				</div>
			</div>
			</Card>
		</>
	);
}
