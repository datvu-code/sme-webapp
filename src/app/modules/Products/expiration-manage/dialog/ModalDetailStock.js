import React, { useState } from "react";
import { Modal } from "react-bootstrap";
import { useQuery, useMutation } from "@apollo/client";
import _ from "lodash";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { useIntl } from "react-intl";
import query_inventoryItemLocationList from "../../../../../graphql/query_inventoryItemLocationList";
import dayjs from "dayjs";
import Table from "rc-table";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";


const ModalDetailStock = ({ onHide, showDetailStock }) => {
	const { formatMessage } = useIntl();
	const history = useHistory();
	const location = useLocation();
	const params = queryString.parse(location.search.slice(1, 100000));
    let locationItem = showDetailStock?.item
    const {data: dataDetailStock, loading} = useQuery(query_inventoryItemLocationList, {
        variables: {
            where: {
                variant: {
                    sku: {
                        _eq: locationItem?.variant?.sku
                    }
                },
                expired_at: {
                    _eq: locationItem.expired_at
                }, 
                sme_warehouse_id: {
                    _eq: locationItem?.warehouse?.id
                }
            }
        }
    })
    console.log(dataDetailStock)
    const columns = [
		{
			title: formatMessage({ defaultMessage: "Ngày nhập kho" }),
			dataIndex: "inbound_at",
			key: "inbound_at",
			align: "center",
			width: 150,
			render: (item, record) => {
				return (
					<>
						<b>
							{record?.inbound_at
								? dayjs(record?.inbound_at)
										.startOf("day")
										.format("DD-MM-YYYY")
								: "--"}
						</b>
					</>
				);
			},
		},
		
		{
			title: formatMessage({ defaultMessage: "Mã lô" }),
			dataIndex: "lot_number",
			key: "lot_number",
			align: "center",
			width: 100,
			render: (item, record) => {
				return <b>{record?.lot_number || "--"}</b>;
			},
		},
		{
			title: formatMessage({ defaultMessage: "Tồn thực tế" }),
			dataIndex: "stock_actual",
			key: "stock_actual",
			width: 100,
			align: "center",
			render: (item, record) => {
				return (
					<div className="d-flex justify-content-center align-items-center" style={{gap:4}}>
						<b>{record?.stock_actual}</b>
					</div>
				);
			},
		},
	];
	return (
		<>
			<Modal size="lg" aria-labelledby="example-modal-sizes-title-lg" centered show={true} onHide={onHide}>
				<Modal.Header>
					<Modal.Title>{formatMessage({ defaultMessage: "Thông tin hạn" })}</Modal.Title>
                    <span>
                        <i
                            className="drawer-filter-icon fas fa-times icon-md text-right cursor-pointer"
                            onClick={onHide}
                        ></i>
                    </span>
				</Modal.Header>
				<Modal.Body className="overlay overlay-block cursor-default">
                    <div className="d-flex justify-content-between align-items-center">
                        <span>{formatMessage({defaultMessage: 'SKU: {sku}'}, {sku: locationItem?.variant?.sku})}</span>
                        <span>{formatMessage({defaultMessage: 'Hạn sử dụng: {expired_at}'}, {expired_at: locationItem?.expired_at ? dayjs(locationItem?.expired_at).startOf("day").format("DD-MM-YYYY") : '--'})}</span>
                    </div>
                    <Table
						style={loading ? { opacity: 0.4 } : {}}
						className="upbase-table"
						columns={columns}
						data={dataDetailStock?.inventoryItemLocationList?.data || []}
						emptyText={
							<div className="d-flex flex-column align-items-center justify-content-center my-10">
								<img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
								<span className="mt-4">{formatMessage({ defaultMessage: "Chưa có sản phẩm nào" })}</span>
							</div>
						}
						tableLayout="auto"
					/>
                </Modal.Body>
			</Modal>
		</>
	);
};

export default ModalDetailStock;
