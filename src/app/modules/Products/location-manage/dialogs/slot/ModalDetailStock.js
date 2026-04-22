import { useQuery } from "@apollo/client";
import React, { memo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import query_locationManagerProductList from "../../../../../../graphql/query_locationManagerProductList";
import PaginationModal from "../../../../../../components/PaginationModal";
import client from "../../../../../../apollo";
import query_sme_catalog_product_variant from "../../../../../../graphql/query_sme_catalog_product_variant";
import dayjs from "dayjs";


const queryGetSmeProductVariants = async (ids) => {
	if (ids?.length == 0) return [];

	const { data } = await client.query({
		query: query_sme_catalog_product_variant,
		variables: {
			where: {
				id: { _in: ids },
			},
		},
		fetchPolicy: "network-only",
	});

	return data?.sme_catalog_product_variant || [];
};

const ModalDetailStock = memo(({ show, onHide, location }) => {
	const { formatMessage } = useIntl();
	const [page, setPage] = useState(1);
	const [dataTable, setDataTable] = useState([]);
	const { data: dataDetail, loading } = useQuery(query_locationManagerProductList, {
		variables: {
			id: location?.id,
		},
		fetchPolicy: "cache-and-network",
		onCompleted: async (data) => {
			let dataVariants = await queryGetSmeProductVariants(data?.locationManagerProductList?.data?.map((item) => item?.variantId));
			const variantList = data?.locationManagerProductList?.data?.map((item) => {
				const variant = dataVariants?.find((_var) => {
					return _var?.id == item?.variantId;
				});
				return {
					...item,
					product_status_name: variant?.product_status_name,
					sku: variant?.sku,
					// size: variant?.size,
				};
			});
			setDataTable(variantList);
		},
	});
	let totalRecord = dataTable?.length || 0;
	let totalPage = Math.ceil(totalRecord / 5);
	return (
		<Modal show={show} aria-labelledby="example-modal-sizes-title-sm" centered onHide={onHide} backdrop={true} size="lg">
			<Modal.Header>
				<Modal.Title>{formatMessage({ defaultMessage: "Thông tin chi tiết hàng hoá trong vị trí" })}</Modal.Title>
				<span>
					<i className="drawer-filter-icon fas fa-times icon-md text-right cursor-pointer" onClick={onHide}></i>
				</span>
			</Modal.Header>
			<Modal.Body className="overlay overlay-block cursor-default">
				<div className="row mb-2">
					<div className="col-12">
						<strong>{formatMessage({ defaultMessage: "Vị trí: {name}" }, { name: location?.name })}</strong>
					</div>
				</div>
				<div className="row mb-2">
					<div className="col-12">
						<strong>{formatMessage({ defaultMessage: "Tỷ lệ chứa: {ratio}%" }, { ratio: location?.storageEquipment?.usageCapacityRatio })}</strong>
					</div>
				</div>
				<div className="row">
					<div className="col-12">
						<strong>{formatMessage({ defaultMessage: "Danh sách hàng hoá đang chứa:" })}</strong>
					</div>
				</div>
				{!loading && (
					<div className="row">
						<div className="col-12 mt-4">
							<table className="table table-borderless product-list table-vertical-center fixed">
								<thead>
									<tr className="font-size-lg">
										<th style={{ fontSize: "14px", textAlign: "center" }} width="20%">
											{formatMessage({ defaultMessage: "SKU hàng hoá" })}
										</th>
										<th style={{ fontSize: "14px", textAlign: "center" }} width="20%">
											{formatMessage({ defaultMessage: "Trạng thái" })}
										</th>
										<th style={{ fontSize: "14px", textAlign: "center" }} width="20%">
											{formatMessage({ defaultMessage: "Kích cỡ hàng hoá" })}
										</th>
										<th style={{ fontSize: "14px", textAlign: "center" }} width="20%">
											{formatMessage({ defaultMessage: "Hạn sử dụng" })}
										</th>
										<th style={{ fontSize: "14px", textAlign: "center" }} width="20%">
											{formatMessage({ defaultMessage: "Số lượng" })}
										</th>
									</tr>
								</thead>
								<tbody>
									{dataTable?.slice(5 * (page - 1), 5 + 5 * (page - 1))?.map((item) => {
										console.log(dataTable)
										return (
											<tr key={`inventory-row-${item?.index}`}>
												<td style={{ textAlign: "center", wordBreak: "break-word" }}>{item?.sku}</td>
												<td style={{ textAlign: "center" }}>{item?.product_status_name}</td>
												<td style={{ textAlign: "center" }}>{item?.size}</td>
												<td style={{ textAlign: "center" }}>{item?.expiredAt
													? dayjs(item.expiredAt).add(7, 'hour').format("DD/MM/YYYY")
													: ""}
												</td>
												<td style={{ textAlign: "center" }}>{item?.stockActual}</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>
					</div>
				)}
				<PaginationModal
					page={page}
					totalPage={totalPage}
					limit={5}
					totalRecord={totalRecord}
					count={dataTable?.slice(5 * (page - 1), 5 + 5 * (page - 1))?.length}
					onPanigate={(page) => setPage(page)}
					emptyTitle={formatMessage({
						defaultMessage: "Chưa có dữ liệu",
					})}
				/>
			</Modal.Body>
		</Modal>
	);
});

export default ModalDetailStock;
