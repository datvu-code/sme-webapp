import React from "react";
import { Formik, Form, Field } from "formik";
import {
  Card,
  CardBody,
  InputVertical,
  TextArea,
} from "../../../../../_metronic/_partials/controls";
import { useSeoForm } from "../hooks/useSeoForm";

export const SeoCard = () => {
  const {
    initialValues,
    validationSchema,
    handleSubmit,
    title,
    subtitle,
  } = useSeoForm();
  const mockDomain = "modern-store.webbuilder.com";
  const mockTitle = "My Awesome Shop - Thời trang và phụ kiện cao cấp hàng đầu";
  const mockDescription =
    "Khám phá bộ sưu tập thời trang mới nhất tại My Awesome Shop. Miễn phí vận chuyển cho đơn hàng từ 500k. Đảm bảo chất lượng, đổi trả dễ dàng trong 30 ngày.";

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
              {" "}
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
              <div className="row">
                <div className="col-10">
                  <div
                    style={{
                      border: "1px solid #E5E7EB",
                      borderRadius: 8,
                      padding: "12px 16px",
                      background: "#F9FAFB",
                      marginBottom: 16,
                    }}
                  >
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#6B7280",
                        marginBottom: 4,
                      }}
                    >
                      {mockDomain}
                    </div>
                    <div
                      style={{
                        fontSize: "14px",
                        color: "#1D4ED8",
                        marginBottom: 4,
                      }}
                    >
                      {mockTitle}
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#4B5563",
                      }}
                    >
                      {mockDescription}
                    </div>
                  </div>
                </div>
              </div>
              <div className="row">
                <div className="mb-3 col-10">
                  <Field
                    name="seoTitle"
                    component={InputVertical}
                    label="Tiêu đề trang"
                    placeholder="Summer Essentials 2024 | Beach Apparel & Accessories Store"
                    customFeedbackLabel=" "
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-10">
                  <Field
                    name="seoDescription"
                    component={TextArea}
                    label="Mô tả Meta"
                    placeholder="Mua sắm bộ sưu tập Summer Essentials 2024..."
                    customFeedbackLabel=" "
                    cols={["col-12", "col-12"]}
                    rows={4}
                  />
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </CardBody>
    </Card>
  );
};
