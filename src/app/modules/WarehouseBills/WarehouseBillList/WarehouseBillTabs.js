import React, { useMemo } from "react";
import { useQuery } from "@apollo/client";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import dayjs from "dayjs";
import { FormattedMessage, useIntl } from "react-intl";
import { Tab } from "../../../../ui/common";
import query_prvListProviderConnected from "../../../../graphql/query_prvListProviderConnected";
import { TYPE_WAREHOUSE } from "../WarehouseBillsUIHelper";
import { useSelector } from "react-redux";

export default function WarehouseBillTabs() {
	const { formatMessage } = useIntl();
	const { user } = useSelector((state) => state.auth);
	const location = useLocation();
	const history = useHistory();
	const params = queryString.parse(location.search.slice(1, 100000));
	console.log(user)
	const { data: dataProviderConnected } = useQuery(query_prvListProviderConnected, {
		fetchPolicy: "cache-and-network",
		skip: !!user?.is_subuser && !user?.permission?.includes('warehouse_bill_view_kiotviet')
	});

	const TYPE_WAREHOUSE_PROVIDER = useMemo(() => {
		if (!dataProviderConnected?.prvListProviderConnected?.data?.length) return TYPE_WAREHOUSE;
		const newTypeWh = [...TYPE_WAREHOUSE];
		if (dataProviderConnected?.prvListProviderConnected?.data?.find((prv) => prv?.system_code === "kiotviet")) {
			newTypeWh.push({
				title: <FormattedMessage defaultMessage="ĐẨY SANG KIOTVIET" />,
				type: "kiotviet",
				id: dataProviderConnected?.prvListProviderConnected?.data?.find((prv) => prv?.system_code === "kiotviet")?.id,
			});
		}
		return newTypeWh;
	}, [dataProviderConnected]);

	console.log(TYPE_WAREHOUSE_PROVIDER)

	const SUB_TABS = useMemo(
		() => [
			{ id: "out", title: formatMessage({ defaultMessage: "Đơn bán" }) },
			{ id: "in", title: formatMessage({ defaultMessage: "Đơn hoàn" }) },
		],
		[formatMessage]
	);

	return (
		<>
			<div style={{ flex: 1 }}>
				<Tab
					size="large"
					tabs={TYPE_WAREHOUSE_PROVIDER.map((_tab) => {
						const { title, type, id } = _tab;
						console.log(_tab)
						return {
							value: type,
							label: title,
							isActive: () => type === (params?.type || "in"),
							onClick: () => {
								if (type !== "kiotviet") {
									if (type === "vietful") {
										history.push(
											`/products/warehouse-bill/list?${queryString.stringify({
												type,
												gt: dayjs().subtract(29, "day").startOf("day").unix(),
												lt: dayjs().endOf("day").unix(),
											})}`
										);
									} else {
										history.push(`/products/warehouse-bill/list?type=${type}`);
									}
								} else {
									history.push(`/products/warehouse-bill/list?type=${type}&sub_tab=out&id=${id}`);
								}
							},
						};
					})}
				/>
			</div>

			{/* Tab của kiotviet */}
			{/* {params?.type === "kiotviet" && (
				<Card>
					<Tab
						tabs={SUB_TABS.map((tab) => ({
							value: tab.id,
							label: tab.title,
							isActive: () => (params?.sub_tab ? tab.id === params?.sub_tab : tab?.id === "out"),
							onClick: () => {
								history.push(
									`/products/warehouse-bill/list?${queryString.stringify({
										...params,
										page: 1,
										sub_tab: tab.id,
									})}`
								);
							},
						}))}
					/>
				</Card>
			)} */}
		</>
	);
}
