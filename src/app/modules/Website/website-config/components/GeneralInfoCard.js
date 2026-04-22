import React from "react";
import { Formik, Form, Field } from "formik";
import {
  Card,
  CardBody,
  InputVertical,
} from "../../../../../_metronic/_partials/controls";
import { useGeneralInfoForm } from "../hooks/useGeneralInfoForm";

export const GeneralInfoCard = () => {
  const {
    initialValues,
    validationSchema,
    handleSubmit,
    title,
    subtitle,
  } = useGeneralInfoForm();

  return (
    <Card className="mb-4">
      <CardBody>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <Form>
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
                    {title}
                  </div>
                  <div
                    style={{
                      margin: 0,
                      fontSize: "14px",
                      color: "#072835",
                    }}
                  >
                    {subtitle}
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  Lưu thay đổi
                </button>
              </div>

              <hr />
              <div className="row mt-3">
                <div className="d-flex align-items-center justify-content-between col-10">
                  <div style={{ flex: 1, marginRight: 16 }}>
                    <Field
                      name="name"
                      component={InputVertical}
                      label="Tên cửa hàng"
                      placeholder="Nhập tên cửa hàng"
                    />
                  </div>

                  <div className="text-right" style={{ minWidth: 220 }}>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#6B7280",
                        marginBottom: 4,
                      }}
                    >
                      Giao diện hiện tại
                    </div>
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#072835",
                      }}
                    >
                      Standard modern V2.1
                    </div>
                  </div>
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </CardBody>
    </Card>
  );
};
