import React, { useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useQuery, useMutation } from "@apollo/client";
import _ from "lodash";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { useIntl } from "react-intl";
import dayjs from "dayjs";
import { toAbsoluteUrl } from "../../../../../../_metronic/_helpers";
import { Field, Formik } from "formik";
import * as Yup from "yup";
import { InputVertical } from "../../../../../../_metronic/_partials/controls";
import mutate_locationManagerCreate from "../../../../../../graphql/mutate_locationManagerCreate";
import { useToasts } from "react-toast-notifications";

const ModalAddArea = ({ onHide, show, warehouseId }) => {
	const { formatMessage } = useIntl();
    const {addToast} = useToasts()
	const history = useHistory();
	const location = useLocation();
	const params = queryString.parse(location.search.slice(1, 100000));

	const [locationManagerCreate, { loading: loadingLocationManagerCreate }] = useMutation(mutate_locationManagerCreate, {
		awaitRefetchQueries: true,
		refetchQueries: ["locationManagerList"],
	});

	const validateSchema = useMemo(() => {
		return {
			code: Yup.string()
				.required("Vui lòng nhập mã khu vực")
				.max(50, "Mã khu vực tối đa 50 ký tự")
				.transform((value) => value?.toUpperCase())
				.matches(/^[A-Z0-9_]+$/, "Mã khu vực chỉ được chứa chữ in hoa, số và dấu gạch dưới (không dấu, không ký tự đặc biệt, không khoảng trắng)"),
			name: Yup.string()
				.nullable()
				.max(125, "Tên khu vực tối đa 125 ký tự")
				.test("chua-ky-tu-space-o-dau-cuoi", formatMessage({ defaultMessage: "Tên khu vực không được chứa dấu cách ở đầu và cuối" }), (value, context) => {
					if (!!value) {
						return value.length == value.trim().length;
					}
					return true;
				})
				.test("chua-ky-tu-2space", formatMessage({ defaultMessage: "Tên khu vực không được chứa 2 dấu cách liên tiếp" }), (value, context) => {
					if (!!value) {
						return !/\s\s+/g.test(value);
					}
					return true;
				}),
			priority: Yup.number()
				.typeError("Mức độ ưu tiên phải là số")
				.required("Vui lòng nhập mức độ ưu tiên")
				.integer("Mức độ ưu tiên phải là số nguyên")
				.min(1, "Mức độ ưu tiên tối thiểu là 1")
				.max(100000000, "Mức độ ưu tiên tối đa là 100.000.000"),
		};
	}, []);
	return (
		<>
			<Formik
				initialValues={{}}
				validationSchema={Yup.object().shape(validateSchema)}
				onSubmit={async (values) => {
					let { data } = await locationManagerCreate({
						variables: {
							created: {
								code: values?.code?.toUpperCase() || "",
								name: values?.name,
								priority: +values?.priority || 0,
								type: "area",
                                warehouseId: warehouseId
							},
						},
					});
					if (data?.locationManagerCreate?.success) {
						addToast(formatMessage({ defaultMessage: "Tạo khu vực thành công." }), { appearance: "success" });
                        onHide();
					} else {
						addToast(data?.locationManagerCreate?.message || formatMessage({ defaultMessage: "Tạo khu vực thất bại." }), { appearance: "error" });
					}
				}}
			>
				{({ values, handleSubmit }) => {
					return (
						<Modal size="lg" aria-labelledby="example-modal-sizes-title-lg" centered show={show} onHide={onHide}>
							<Modal.Header>
								<Modal.Title>{formatMessage({ defaultMessage: "Thêm mới khu vực" })}</Modal.Title>
								<span>
									<i className="drawer-filter-icon fas fa-times icon-md text-right cursor-pointer" onClick={onHide}></i>
								</span>
							</Modal.Header>
							<Modal.Body className="overlay overlay-block cursor-default">
								<div className="row mb-4">
									<div className="col-12">
										<Field
											name="code"
											component={InputVertical}
											required
											maxChar={15}
											placeholder={formatMessage({ defaultMessage: "Nhập mã khu vực" })}
											label={"Mã khu vực"}
											customFeedbackLabel={" "}
										/>
									</div>
								</div>
								<div className="row mb-4">
									<div className="col-12">
										<Field
											name="name"
											component={InputVertical}
											maxChar={125}
											placeholder={formatMessage({ defaultMessage: "Nhập tên khu vực" })}
											label={"Tên khu vực"}
											customFeedbackLabel={" "}
										/>
									</div>
								</div>
								<div className="row">
									<div className="col-12">
										<Field
											name="priority"
											component={InputVertical}
											required
											type="number"
											placeholder={formatMessage({ defaultMessage: "Nhập mức độ ưu tiên" })}
											label={"Mức độ ưu tiên"}
											customFeedbackLabel={" "}
										/>
									</div>
								</div>
							</Modal.Body>
							<Modal.Footer className="form" style={{ borderTop: "none", justifyContent: "end", paddingTop: 0 }}>
								<div className="form-group">
									<button type="button" className="btn btn-secondary mr-3" style={{ width: 100 }} onClick={onHide} disabled={loadingLocationManagerCreate}>
										{formatMessage({ defaultMessage: "Huỷ" })}
									</button>
									<button type="submit" className="btn btn-primary btn-elevate" style={{ width: 100 }} onClick={handleSubmit} disabled={loadingLocationManagerCreate}>
										{formatMessage({ defaultMessage: "Tạo" })}
									</button>
								</div>
							</Modal.Footer>
						</Modal>
					);
				}}
			</Formik>
		</>
	);
};

export default ModalAddArea;
