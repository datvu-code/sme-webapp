import React, { useMemo, memo, useEffect, useState } from "react";
import { useIntl } from "react-intl";
import { Card, CardBody, CardHeader } from "../../../../../_metronic/_partials/controls";
import ModalUploadEvidence from "../dialogs/ModalUploadEvidence";
import dayjs from 'dayjs';
const Sticky = require("sticky-js");

const EvidenceSection = ({ dataPOBill }) => {
	const { formatMessage } = useIntl();
	const [showUpload, setShowUpload] = useState({
		show: false,
		dataPOBill: null,
	});
	console.log(dataPOBill);
	return (
		<>
			{showUpload?.show && (
				<ModalUploadEvidence
					show={showUpload?.show}
					dataPOBill={dataPOBill}
					onHide={() => {
						setShowUpload({
							show: false,
							dataPOBill: null,
						});
					}}
				/>
			)}
			<Card style={{ position: "relative", opacity: 1 }}>
				<CardHeader className="ml-auto" title={formatMessage({ defaultMessage: "Thông tin hoá đơn" })} />
				<CardBody className="px-4 py-4">
					<div className="d-flex flex-column mb-4" style={{ gap: 10 }}>
						{dataPOBill?.sme_purchase_order_invoices?.filter(item => !item?.deleted_at)?.map((inv) => {
							return (
								<div>
									<span
										className="text-primary cursor-pointer"
										style={{ textDecoration: "underline" }}
										onClick={() => {
											saveAs(inv?.file_url, inv?.file_name);
										}}
									>
										{inv?.file_name}
									</span>
									<span className="ml-2">cập nhật lúc {dayjs(inv?.created_at).format('DD/MM/YYYY')}</span>
									<span className="ml-2">bởi {inv?.uploaded_by?.name}</span>
								</div>
							);
						})}
					</div>
					<div className="d-flex justify-content-center">
						<button
							className="btn btn-primary ml-4"
							type="submit"
							style={{ width: 150 }}
							onClick={() => {
								setShowUpload({
									show: true,
									dataPOBill: dataPOBill,
								});
							}}
						>
							{formatMessage({ defaultMessage: "Cập nhật hoá đơn" })}
						</button>
					</div>
				</CardBody>
			</Card>
		</>
	);
};

export default memo(EvidenceSection);
