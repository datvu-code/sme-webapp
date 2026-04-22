import React, { memo, useEffect, useRef, useState } from "react";
import { Modal } from "react-bootstrap";
import { Field, Formik } from "formik";
import * as Yup from "yup";
import { useToasts } from "react-toast-notifications";
import { useIntl } from "react-intl";
import { InputVertical, LoadingDialog } from "../../../../../_metronic/_partials/controls";
import { useMutation } from "@apollo/client";
import mutate_prvConnectProvider from "../../.../../../../../graphql/mutate_prvConnectProvider";
import query_prvListProviderConnected from "../../../../../graphql/query_prvListProviderConnected";

const initialValues = {
    access_token: ""
};

const validationSchema = (formatMessage) => Yup.object().shape({
    access_token: Yup.string()
        .required(formatMessage({ defaultMessage: "Vui lòng nhập Access Token" }))
        .min(1, formatMessage({ defaultMessage: "Token không hợp lệ" }))
});

const ModalConnectSepay = ({ onHide, onConnected, isShow }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const _form = useRef(null);

    const [ prvConnectProvider, { loading: loadPrvConnectProvider }] = useMutation(mutate_prvConnectProvider, {
        awaitRefetchQueries: true,
        refetchQueries: ['prvListProviderConnected'],
    });

    useEffect(() => {
        if (!isShow && _form.current) {
            _form.current.resetForm();
        }
    }, [isShow]);

    return (
        <>
            <LoadingDialog show={loadPrvConnectProvider} />
            <Formik
                initialValues={initialValues}
                validationSchema={validationSchema(formatMessage)}
                onSubmit={async (values) => {
                    const { data } = await prvConnectProvider({
                        variables: {
                            provider_code: "sepay",
                            access_token: values?.access_token,
                        },
                    });
                    const result = data?.prvConnectProvider;
                    if (result?.success === 1) {
                        addToast(formatMessage({ defaultMessage: "Kết nối SePay thành công" }),
                            { appearance: "success" }
                        );
                        if (onConnected) onConnected();
                        onHide();
                    } else {
                        addToast(result?.message || formatMessage({ defaultMessage: "Kết nối SePay thất bại" }),
                            { appearance: "error" }
                        );
                    }
                }}
                innerRef={_form}
            >
                {({ handleSubmit }) => (
                    <Modal
                        show={isShow}
                        onHide={onHide}
                        centered
                        backdrop={true}
                        size="md"
                        style={loadPrvConnectProvider ? { opacity: 0.4, pointerEvents: "none" } : {}}
                    >
                        <Modal.Header closeButton>
                            <Modal.Title>
                                {formatMessage({
                                    defaultMessage: "Kết nối hệ thống SePay",
                                })}
                            </Modal.Title>
                        </Modal.Header>

                        <Modal.Body>
                            <div className="mt-2 mb-2">
                                <p className="mb-1">
                                    {formatMessage({
                                        defaultMessage: "Access Token",
                                    })}
                                </p>
                                <Field
                                    name="access_token"
                                    component={InputVertical}
                                    placeholder="Nhập Access Token"
                                    required
                                />
                            </div>
                        </Modal.Body>

                        <Modal.Footer>
                            <button
                                type="button"
                                onClick={onHide}
                                className="btn btn-secondary btn-elevate mr-3"
                            >
                                {formatMessage({ defaultMessage: "Hủy" })}
                            </button>

                            <button
                                type="button"
                                onClick={handleSubmit}
                                className="btn btn-primary btn-elevate"
                            >
                                {formatMessage({ defaultMessage: "Kết nối" })}
                            </button>
                        </Modal.Footer>
                    </Modal>
                )}
            </Formik>
        </>
    );
};

export default memo(ModalConnectSepay);
