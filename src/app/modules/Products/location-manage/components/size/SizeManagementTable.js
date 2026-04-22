import _ from "lodash";
import React, { Fragment, memo, useCallback, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import Table from "rc-table";
import EditableVertical from "./EditableVertical";
import { useMutation, useQuery } from "@apollo/client";
import query_sizeConversionList from "../../../../../../graphql/query_sizeConversionList";
import { toAbsoluteUrl } from "../../../../../../_metronic/_helpers";
import mutate_sizeConversionUpsert from "../../../../../../graphql/mutate_sizeConversionUpsert";
import { useToasts } from "react-toast-notifications";

const SizeManagementTable = ({ warehouseId }) => {
	const { formatMessage } = useIntl();
	const { addToast } = useToasts();
	const { data, loading, refetch } = useQuery(query_sizeConversionList, {
		variables: {
			warehouseId,
		},
		fetchPolicy: "cache-and-network",
	});

	const [sizeConversionUpsert, { loading: loadingSizeConversionUpsert }] = useMutation(mutate_sizeConversionUpsert, {
		awaitRefetchQueries: true,
		refetchQueries: ["sizeConvertionList"],
	});
	const handleUpdate = useCallback(
		async (ratio, code, callback) => {
			let { data: dataUpdate } = await sizeConversionUpsert({
				variables: {
					upsert: {
						code,
						radio: +ratio,
						warehouseId,
					},
				},
			});
			if (dataUpdate?.sizeConversionUpsert?.success) {
				addToast(formatMessage({ defaultMessage: "Cập nhật tỷ lệ chuyển đổi thành công" }), { appearance: "success" });
				refetch()
				callback();
			} else {
				addToast(formatMessage({ defaultMessage: "Cập nhật tỷ lệ chuyển đổi thất bại" }), { appearance: "error" });
			}
		},
		[warehouseId]
	);
	const columns = [
		{
			title: formatMessage({ defaultMessage: "Danh mục kích cỡ" }),
			align: "left",
			width: 160,
			render: (record, item) => {
				return <div>{record?.name}</div>;
			},
		},
		{
			title: formatMessage({ defaultMessage: "Bội số so với kích cỡ nhỏ nhất" }),
			align: "left",
			width: 160,
			render: (record, item) => {
				return (
					<div>
						{record?.name == "XS" ? (
							<span>1 XS</span>
						) : (
							<EditableVertical
								id={record?.value}
								text={record?.ratio ? record?.ratio : null}
								onConfirm={(value, callback) => {
									handleUpdate(value?.ratio, record?.name, callback);
								}}
							/>
						)}
					</div>
				);
			},
		},
	];
	const dataTable = useMemo(() => {
		let sizeList = ["XS", "S", "M", "L", "XL", "XXL"];
		return sizeList?.map((size) => {
			const currentSize = data?.sizeConversionList?.data?.find((item) => item?.code == size);
			return {
				name: size,
				value: size.toLowerCase(),
				ratio: currentSize?.radio,
			};
		});
	}, [data]);
	return (
		<div
			style={{
				borderRadius: 6,
				minHeight: 220,
				marginTop: 20,
			}}
		>
			<div className="row">
				<div className="col-8">
					<Table
						style={loading || loadingSizeConversionUpsert ? { opacity: 0.4 } : {}}
						className="upbase-table mx-4 mb-4"
						columns={columns}
						data={dataTable}
						emptyText={
							<div className="d-flex flex-column align-items-center justify-content-center my-10">
								<img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
								<span className="mt-4">{formatMessage({ defaultMessage: "Chưa có dữ liệu" })}</span>
							</div>
						}
						tableLayout="auto"
						sticky={{ offsetHeader: 45 }}
					/>
				</div>
			</div>
		</div>
	);
};

export default SizeManagementTable;
