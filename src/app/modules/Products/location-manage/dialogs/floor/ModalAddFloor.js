import React, { useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useQuery, useMutation } from "@apollo/client";
import _ from "lodash";
import makeAnimated from 'react-select/animated';
import { useIntl } from "react-intl";
import { Field, Formik } from "formik";
import * as Yup from "yup";
import { InputVertical, Select } from "../../../../../../_metronic/_partials/controls";
import mutate_locationManagerCreate from "../../../../../../graphql/mutate_locationManagerCreate";
import { useToasts } from "react-toast-notifications";
import { ReSelectVertical } from "../../../../../../_metronic/_partials/controls/forms/ReSelectVertical";
import query_locationManagerList from "../../../../../../graphql/query_locationManagerList";

const animatedComponents = makeAnimated();

const ModalAddFloor = ({ onHide, show, warehouseId }) => {
    const { formatMessage } = useIntl();
    const {addToast} = useToasts()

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

    const validateSchema = useMemo(() => {
        return {
            area: Yup.object()
                .required("Vui lòng chọn mã khu vực"),
            code: Yup.number()
                .typeError("Mã tầng phải là số")
                .required("Vui lòng nhập mã tầng")
                .integer("Mã tầng phải là số nguyên")
                .min(0, "Mã tầng tối thiểu là 0")
                .max(100, "Mã tầng tối đa là 100"),
            priority: Yup.number()
                .typeError("Mức độ ưu tiên phải là số")
                .required("Vui lòng nhập mức độ ưu tiên")
                .integer("Mức độ ưu tiên phải là số nguyên")
                .min(1, "Mức độ ưu tiên tối thiểu là 1")
                .max(100000000, "Mức độ ưu tiên tối đa là 100.000.000"),
        };
    }, []);
    
    const optionArea = useMemo(() => {
        if (!dataArea?.locationManagerList?.data?.length) return []
        return dataArea?.locationManagerList?.data?.map(item => ({
            label: item?.code,
            value: item?.id
        }))
    }, [dataArea])
    return (
        <>
            <Formik
                initialValues={{}}
                validationSchema={Yup.object().shape(validateSchema)}
                onSubmit={async (values) => {
                    let { data } = await locationManagerCreate({
                        variables: {
                            created: {
                                code: `${values?.code}` || "",
                                priority: +values?.priority || 0,
                                type: "level",
                                warehouseId: warehouseId,
                                areaId: values?.area?.value
                            },
                        },
                    });
                    if (data?.locationManagerCreate?.success) {
                        addToast(formatMessage({ defaultMessage: "Tạo tầng thành công." }), { appearance: "success" });
                        onHide();
                    } else {
                        addToast(data?.locationManagerCreate?.message || formatMessage({ defaultMessage: "Tạo tầng thất bại." }), { appearance: "error" });
                    }
                }}
            >
                {({ errors, handleSubmit }) => {
                    console.log(errors)
                    return (
                        <Modal size="lg" aria-labelledby="example-modal-sizes-title-lg" centered show={show} onHide={onHide}>
                            <Modal.Header>
                                <Modal.Title>{formatMessage({ defaultMessage: "Thêm mới tầng" })}</Modal.Title>
                                <span>
                                    <i className="drawer-filter-icon fas fa-times icon-md text-right cursor-pointer" onClick={onHide}></i>
                                </span>
                            </Modal.Header>
                            <Modal.Body className="overlay overlay-block cursor-default">
                                <div className="row">
                                    <div className="col-12">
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
                                        />
                                    </div>
                                </div>
                                <div className="row">
                                    <div className="col-12">
                                        <Field
                                            name="code"
                                            component={InputVertical}
                                            required
                                            type="number"
                                            placeholder={formatMessage({ defaultMessage: "Nhập mã tầng" })}
                                            label={"Mã tầng"}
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

export default ModalAddFloor;
