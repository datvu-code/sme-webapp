import React from "react";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { useHistory } from "react-router-dom";

export const DomainCard = () => {
	const history = useHistory();
	return (
		<Card className="mb-4">
			<CardBody>
				<div className="d-flex justify-content-between align-items-center w-100 mb-3">
					<div>
						<div
							className="text-lg font-weight-bold"
							style={{
								margin: 0,
								fontSize: "18px",
								fontWeight: 600,
								color: "#072835",
							}}
						>
							Quản lý tên miền
						</div>
						<div
							style={{
								margin: 0,
								fontSize: "14px",
								color: "#072835",
							}}
						>
							Kết nối tên miền riêng hoặc sử dụng tên miền mặc định
						</div>
					</div>
					<button type="button" className="btn btn-primary" onClick={() => history.push("/website/domain")}>
						Kết nối tên miền mới
					</button>
				</div>

				<div style={{ border: "1px solid #E5E7EB", borderRadius: 8, overflow: "hidden" }}>
					<div
					className="p-3 text-lg font-weight-bold w-100" style={{ background: "#F3F4F6" }}>
						Tên miền
					</div>

					<div className="d-flex align-items-center gap-3" style={{ padding: "14px 16px" }}>
						<div className="text-lg font-weight-bold">Myshop.upbase.com</div>
						<span
						className="badge badge-primary text-white ml-3">
							Hệ thống
						</span>
					</div>
				</div>
			</CardBody>
		</Card>
	);
};

