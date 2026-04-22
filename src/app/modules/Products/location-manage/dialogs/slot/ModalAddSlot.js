import React, { useMemo, useState } from "react";
import { Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useQuery, useMutation } from "@apollo/client";
import _ from "lodash";
import { useHistory, useLocation } from "react-router-dom";
import makeAnimated from 'react-select/animated';
import queryString from "querystring";
import { useIntl } from "react-intl";
import { Field, Formik } from "formik";
import * as Yup from "yup";
import { InputVertical, Select } from "../../../../../../_metronic/_partials/controls";
import mutate_locationManagerCreate from "../../../../../../graphql/mutate_locationManagerCreate";
import { useToasts } from "react-toast-notifications";
import { ReSelectVertical } from "../../../../../../_metronic/_partials/controls/forms/ReSelectVertical";
import query_locationManagerList from "../../../../../../graphql/query_locationManagerList";

const animatedComponents = makeAnimated();

const ModalAddSlot = ({ onHide, show, warehouseId }) => {
    const { formatMessage } = useIntl();
    const {addToast} = useToasts()
    const history = useHistory();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));

    const [locationManagerCreate, { loading: loadingLocationManagerCreate }] = useMutation(mutate_locationManagerCreate, {
        awaitRefetchQueries: true,
        refetchQueries: ["locationManagerList"],
    });

    const { data: dataArea, loading: loadingDataArea } = useQuery(query_locationManagerList, {
        variables: {
            warehouseId,
            type: 'area',
            isActive: true
        },
        fetchPolicy: "cache-and-network",
    });

    const { data: dataFloor, loading: loadingDataFloor } = useQuery(query_locationManagerList, {
        variables: {
            warehouseId,
            type: 'level',
            isActive: true
        },
        fetchPolicy: "cache-and-network",
    });

    const { data: dataRack, loading: loadingDataRack } = useQuery(query_locationManagerList, {
        variables: {
            warehouseId,
            type: 'rack',
            isActive: true
        },
        fetchPolicy: "cache-and-network",
    });

    const validateSchema = useMemo(() => {
        return {
            area: Yup.object()
                .required("Vui lòng chọn mã khu vực")
                .nullable(),
            rack: Yup.object()
                .required("Vui lòng chọn mã kệ").nullable(),
            floor: Yup.object()
                .required("Vui lòng chọn mã tầng").nullable(),
            code: Yup.string()
                .required("Vui lòng nhập mã vị trí")
                .max(50, "Mã vị trí tối đa 50 ký tự")
                .transform((value) => value?.toUpperCase())
                .matches(/^[A-Z0-9_]+$/, "Mã vị trí chỉ được chứa chữ in hoa, số và dấu gạch dưới (không dấu, không ký tự đặc biệt, không khoảng trắng)"),
            name: Yup.string()
                .nullable()
                .max(125, "Tên vị trí tối đa 125 ký tự")
                .test("chua-ky-tu-space-o-dau-cuoi", formatMessage({ defaultMessage: "Tên vị trí không được chứa dấu cách ở đầu và cuối" }), (value, context) => {
                    if (!!value) {
                        return value.length == value.trim().length;
                    }
                    return true;
                })
                .test("chua-ky-tu-2space", formatMessage({ defaultMessage: "Tên vị trí không được chứa 2 dấu cách liên tiếp" }), (value, context) => {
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
            length: Yup.number()
                .typeError("Chiều dài phải là số")
                .integer("Chiều dài phải là số nguyên")
                .min(1, "Chiều dài tối thiểu là 1")
                .max(1000000, "Chiều dài tối đa là 1.000.000"),
            width: Yup.number()
                .typeError("Chiều rộng phải là số")
                .integer("Chiều rộng phải là số nguyên")
                .min(1, "Chiều rộng tối thiểu là 1")
                .max(1000000, "Chiều rộng tối đa là 1.000.000"),
            height: Yup.number()
                .typeError("Chiều cao phải là số")
                .integer("Chiều cao phải là số nguyên")
                .min(1, "Chiều cao tối thiểu là 1")
                .max(1000000, "Chiều cao tối đa là 1.000.000"),
            quantity: Yup.number()
                .typeError("Số lượng chứa tối đa phải là số")
                .required("Vui lòng nhập số lượng chứa tối đa")
                .integer("Số lượng chứa tối đa phải là số nguyên")
                .min(1, "Số lượng chứa tối đa tối thiểu là 1")
                .max(1000000, "Số lượng chứa tối đa tối đa là 1.000.000"),
        };
    }, []);
    
    const optionArea = useMemo(() => {
        if (!dataArea?.locationManagerList?.data?.length) return []
        return dataArea?.locationManagerList?.data?.map(item => ({
            label: item?.code,
            value: item?.id
        }))
    }, [dataArea])
    const optionRack = useMemo(() => {
        if (!dataRack?.locationManagerList?.data?.length) return []
        return dataRack?.locationManagerList?.data?.map(item => ({
            label: item?.code,
            value: item?.id,
            areaId: item?.area?.id
        }))
    }, [dataRack])
    const optionLevel = useMemo(() => {
        if (!dataFloor?.locationManagerList?.data?.length) return []
        return dataFloor?.locationManagerList?.data?.map(item => ({
            label: item?.code,
            value: item?.id,
            areaId: item?.area?.id
        }))
    }, [dataFloor])
    return (
        <>
            <Formik
                initialValues={{
                    quantity: 200
                }}
                validationSchema={Yup.object().shape(validateSchema)}
                onSubmit={async (values) => {
                    let { data } = await locationManagerCreate({
                        variables: {
                            created: {
                                code: values?.code?.toUpperCase() || "",
                                name: values?.name,
                                priority: +values?.priority || 0,
                                type: "slot",
                                warehouseId: warehouseId,
                                areaId: values?.area?.value,
                                rackId: values?.rack?.value,
                                levelId: values?.floor?.value,
                                length: values?.length || null,
                                width: values?.width || null,
                                height: values?.height || null,
                                maxCapacity: values?.quantity,
                            },
                        },
                    });
                    if (data?.locationManagerCreate?.success) {
                        addToast(formatMessage({ defaultMessage: "Tạo vị trí thành công." }), { appearance: "success" });
                        onHide();
                    } else {
                        addToast(data?.locationManagerCreate?.message || formatMessage({ defaultMessage: "Tạo vị trí thất bại." }), { appearance: "error" });
                    }
                }}
            >
                {({ values, handleSubmit, setFieldValue }) => {
                    return (
                        <Modal size="xl" aria-labelledby="example-modal-sizes-title-lg" centered show={show} onHide={onHide}>
                            <Modal.Header>
                                <Modal.Title>{formatMessage({ defaultMessage: "Thêm mới vị trí" })}</Modal.Title>
                                <span>
                                    <i className="drawer-filter-icon fas fa-times icon-md text-right cursor-pointer" onClick={onHide}></i>
                                </span>
                            </Modal.Header>
                            <Modal.Body className="overlay overlay-block cursor-default">
                                <div className="row">
                                    <div className="col-4">
                                        <Field
                                            name={'area'}
                                            component={ReSelectVertical}
                                            style={{ marginBottom: 0 }}
                                            placeholder={formatMessage({ defaultMessage: 'Chọn khu vực' })}
                                            label={formatMessage({ defaultMessage: 'Mã khu vực' })}
                                            customFeedbackLabel={' '}
                                            required
                                            components={animatedComponents}
                                            options={optionArea}
                                            loading={loadingDataArea}
                                            onChanged={() => {
                                                setFieldValue('rack', null)
                                                setFieldValue('floor', null)
                                            }}
                                        />
                                    </div>
                                    <div className="col-4">
                                        <Field
                                            name={'rack'}
                                            component={ReSelectVertical}
                                            style={{ marginBottom: 0 }}
                                            placeholder={formatMessage({ defaultMessage: 'Chọn kệ' })}
                                            label={formatMessage({ defaultMessage: 'Mã kệ' })}
                                            customFeedbackLabel={' '}
                                            required
                                            components={animatedComponents}
                                            options={values?.area ? optionRack?.filter(opt => opt?.areaId == values?.area?.value) : []}
                                            loading={loadingDataRack}
                                        />
                                    </div>
                                    <div className="col-4">
                                        <Field
                                            name={'floor'}
                                            component={ReSelectVertical}
                                            style={{ marginBottom: 0 }}
                                            placeholder={formatMessage({ defaultMessage: 'Chọn tầng' })}
                                            label={formatMessage({ defaultMessage: 'Mã tầng' })}
                                            customFeedbackLabel={' '}
                                            required
                                            components={animatedComponents}
                                            options={values?.area ? optionLevel?.filter(opt => opt?.areaId == values?.area?.value) : []}
                                            loading={loadingDataFloor}
                                        />
                                    </div>
                                </div>
                                <div className="row mb-4">
                                    <div className="col-4">
                                        <Field
                                            name="code"
                                            component={InputVertical}
                                            required
                                            maxChar={15}
                                            placeholder={formatMessage({ defaultMessage: "Nhập mã vị trí" })}
                                            label={"Mã vị trí"}
                                            customFeedbackLabel={" "}
                                        />
                                    </div>
                                    <div className="col-4">
                                        <Field
                                            name="name"
                                            component={InputVertical}
                                            maxChar={125}
                                            placeholder={formatMessage({ defaultMessage: "Nhập tên vị trí" })}
                                            label={"Tên vị trí"}
                                            customFeedbackLabel={" "}
                                        />
                                    </div>
                                    <div className="col-4">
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
                                <div className="row mb-4">
                                    <div className="col-4">
                                        <Field
                                            name="length"
                                            component={InputVertical}
                                            type="number"
                                            placeholder={formatMessage({ defaultMessage: "Nhập chiều dài" })}
                                            label={"Chiều dài (cm)"}
                                            customFeedbackLabel={" "}
                                        />
                                    </div>
                                    <div className="col-4">
                                        <Field
                                            name="width"
                                            component={InputVertical}
                                            type="number"
                                            placeholder={formatMessage({ defaultMessage: "Nhập chiều rộng" })}
                                            label={"Chiều rộng (cm)"}
                                            customFeedbackLabel={" "}
                                        />
                                    </div>
                                    <div className="col-4">
                                        <Field
                                            name="height"
                                            component={InputVertical}
                                            type="number"
                                            placeholder={formatMessage({ defaultMessage: "Nhập chiều cao" })}
                                            label={"Chiều cao (cm)"}
                                            customFeedbackLabel={" "}
                                        />
                                    </div>
                                </div>
                                <div className="row">
                                    <div className="col-4">
                                        <Field
                                            name="quantity"
                                            component={InputVertical}
                                            required
                                            type="number"
                                            placeholder={formatMessage({ defaultMessage: "Nhập số lượng chứa tối đa" })}
                                            label={<>
                                                <span className="txt-vh-des fs-14">{formatMessage({ defaultMessage: "Số lượng chứa tối đa" })}</span>
                                                <OverlayTrigger
                                                    overlay={
                                                        <Tooltip>{formatMessage({ defaultMessage: "Số lượng chứa tối đa được tính trên size nhỏ nhất là XS" })}</Tooltip>
                                                    }
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="ml-2 bi bi-info-circle" viewBox="0 0 16 16">
                                                        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                                                        <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                                                    </svg>
                                                </OverlayTrigger>
                                            </>}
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

export default ModalAddSlot;
