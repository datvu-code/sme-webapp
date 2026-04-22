import { Field, Formik } from "formik";
import React from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import * as Yup from "yup";
import { useToasts } from "react-toast-notifications";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import { TooltipWrapper } from "../../Finance/payment-reconciliation/common/TooltipWrapper";
import { InputVertical } from "../../../../_metronic/_partials/controls";
import mutate_prvConnectProvider from "../../../../graphql/mutate_prvConnectProvider";
import { useMutation } from "@apollo/client";

const DialogConnectAmis = ({ show, onHide }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();

    const initialValues = {
        appid: "",
        tax_code: "",
    };

    const [mutatePrvConnectProvider, { loading }] = useMutation(
        mutate_prvConnectProvider,
        {
            awaitRefetchQueries: true,
            refetchQueries: ['prvListProvider'],
        }
    );

    return (
        <div>
            <LoadingDialog show={loading} />

            <Formik
                enableReinitialize
                initialValues={initialValues}
                onSubmit={async (values) => {
                    try {
                        const { data } = await mutatePrvConnectProvider({
                            variables: {
                                client_id: values.appid,
                                client_secret: values.tax_code,
                                provider_code: "amis",
                            },
                        });

                        if (data?.prvConnectProvider?.success) {
                            addToast(
                                formatMessage({
                                    defaultMessage: "Kết nối thành công",
                                }),
                                { appearance: "success" }
                            );
                        } else {
                            addToast(
                                formatMessage({
                                    defaultMessage: "Kết nối thất bại",
                                }),
                                { appearance: "error" }
                            );
                        }

                        onHide();
                    } catch (error) {
                        addToast(
                            formatMessage({
                                defaultMessage: "Kết nối thất bại",
                            }),
                            { appearance: "error" }
                        );
                    }
                }}
            >
                {({ handleSubmit }) => (
                    <Modal
                        size="md"
                        show={show}
                        centered
                        onHide={onHide}
                        backdrop={true}
                    >
                        <Modal.Header closeButton={false}>
                            <Modal.Title>
                                {formatMessage({
                                    defaultMessage: "Kết nối hệ thống AMIS",
                                })}
                            </Modal.Title>
                        </Modal.Header>

                        <Modal.Body>
                            <div className="row d-flex align-items-center mb-3">
                                <div className="col-3 text-right">
                                    <span>
                                        {formatMessage({
                                            defaultMessage: "APPID",
                                        })}
                                    </span>
                                </div>
                                <div className="col-9 hiddenCountText pl-0 custom-select-field">
                                    <Field
                                        name="appid"
                                        component={InputVertical}
                                        placeholder={formatMessage({
                                            defaultMessage:
                                                "Nhập chuỗi kí tự được Misa cung cấp",
                                        })}
                                        customFeedbackLabel={" "}
                                        cols={["col-0", "col-12"]}
                                    />
                                </div>
                            </div>

                            <div className="row d-flex align-items-center">
                                <div className="col-3 text-right">
                                    <span>
                                        {formatMessage({
                                            defaultMessage: "Mã kết nối",
                                        })}
                                    </span>
                                </div>
                                <div className="col-9 hiddenCountText pl-0 custom-select-field">
                                    <Field
                                        name="tax_code"
                                        component={InputVertical}
                                        placeholder={formatMessage({
                                            defaultMessage:
                                                "Nhập mã kết nối của công ty",
                                        })}
                                        customFeedbackLabel={" "}
                                        cols={["col-0", "col-12"]}
                                    />
                                </div>
                            </div>
                        </Modal.Body>

                        <Modal.Footer
                            style={{
                                justifyContent: "end",
                                paddingTop: 10,
                                paddingBottom: 10,
                            }}
                        >
                            <button
                                disabled={loading}
                                type="button"
                                className="btn mr-3"
                                style={{
                                    width: 100,
                                    background: "gray",
                                    color: "white",
                                }}
                                onClick={onHide}
                            >
                                {formatMessage({ defaultMessage: "Hủy" })}
                            </button>
                            <button
                                disabled={loading}
                                type="button"
                                className="btn btn-primary mr-3"
                                style={{ width: 100 }}
                                onClick={handleSubmit}
                            >
                                {formatMessage({ defaultMessage: "Cập nhật" })}
                            </button>
                        </Modal.Footer>
                    </Modal>
                )}
            </Formik>
        </div>
    );
};

export default DialogConnectAmis;
