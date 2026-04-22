import { useIntl } from "react-intl";
import { useSubheader } from "../../../../_metronic/layout";
import { useLayoutEffect } from "react";
import { Helmet } from "react-helmet";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { Button } from "../../../../ui/common";
import LoadingDialog from "../../ProductsStore/product-edit/LoadingDialog";
import { Formik, Form } from "formik";
import { useLoyaltyConfigForm } from "../hooks/useLoyaltyConfigForm";
import GeneralConfig from "./components/GeneralConfig";
import PointConfig from "./components/PointConfig";
import OtherConfig from "./components/OtherConfig";
import ErrorModal from "./components/ErrorModal";
import * as Yup from "yup";
import RankConfig from "./components/RankConfig";

const validationSchema = Yup.object().shape({
  isActiveLoyalty: Yup.boolean().required(),
  isInitCustomer: Yup.string().required(
    "Vui lòng chọn cấu hình khởi tạo khách hàng"
  ),
  isActiveCustomer: Yup.string().required(
    "Vui lòng chọn cấu hình kích hoạt khách hàng"
  ),
  pointExpiryType: Yup.object()
    .shape({
      value: Yup.string().required(),
      label: Yup.string().required(),
    })
    .required(),
  expiredAt: Yup.mixed().nullable(),
  isActiveEarnAll: Yup.boolean().required(),
  rankType: Yup.string().required(),
});

const LoyaltyConfiguration = () => {
  const { formatMessage } = useIntl();
  const { setBreadcrumbs } = useSubheader();
  const {
    loyaltyConfigData,
    isLoadingConfig,
    configError,
    refetchConfig,
    isUpdating,
    getInitialFormValues,
    handleFormSubmit,
    errorModal,
    handleCloseErrorModal,
  } = useLoyaltyConfigForm();
  useLayoutEffect(() => {
    setBreadcrumbs([
      {
        title: formatMessage({
          defaultMessage: "Cấu hình khách hàng thân thiết",
        }),
      },
    ]);
  }, [setBreadcrumbs, formatMessage]);

  if (isLoadingConfig) {
    return (
      <Card>
        <CardBody>
          <LoadingDialog
            show={isLoadingConfig}
            title={formatMessage({ defaultMessage: "Đang tải dữ liệu..." })}
          />
        </CardBody>
      </Card>
    );
  }

  const initialFormValues = getInitialFormValues();

  return (
    <>
      <Helmet
        titleTemplate={`UpS - ${formatMessage({
          defaultMessage: "Cấu hình khách hàng thân thiết",
        })}`}
        defaultTitle={`UpS - ${formatMessage({
          defaultMessage: "Cấu hình khách hàng thân thiết",
        })}`}
      >
        <meta
          name="description"
          content={`UpS - ${formatMessage({
            defaultMessage: "Cấu hình khách hàng thân thiết",
          })}`}
        />
      </Helmet>
      <LoadingDialog
        show={isUpdating}
        title={formatMessage({ defaultMessage: "Đang lưu cấu hình..." })}
      />
      <Formik
        initialValues={initialFormValues}
        validationSchema={validationSchema}
        onSubmit={handleFormSubmit}
        enableReinitialize
      >
        {({
          values,
          errors,
          touched,
          handleSubmit,
          isSubmitting,
          dirty,
          setFieldValue,
          setFieldTouched,
        }) => {
          return (
            <Form className="w-100" onSubmit={handleSubmit}>
              {/* CARD 1: THÔNG TIN CHUNG */}
              <Card className="my-4">
                <CardBody>
                  <div>
                    <strong style={{ fontSize: 14, color: "#000" }}>
                      {formatMessage({ defaultMessage: "Thông tin chung" })}
                    </strong>
                  </div>
                  <hr />
                  <GeneralConfig
                    values={values}
                    errors={errors}
                    touched={touched}
                    formatMessage={formatMessage}
                    setFieldValue={setFieldValue}
                    setFieldTouched={setFieldTouched}
                  />
                </CardBody>
              </Card>
              <Card className="mb-4">
                <CardBody>
                  <div>
                    <strong style={{ fontSize: 14, color: "#000" }}>
                      {formatMessage({ defaultMessage: "Thiết lập điểm" })}
                    </strong>
                  </div>
                  <hr />
                  <PointConfig
                    values={values}
                    errors={errors}
                    touched={touched}
                    formatMessage={formatMessage}
                    setFieldValue={setFieldValue}
                    setFieldTouched={setFieldTouched}
                  />
                </CardBody>
              </Card>
              <Card className="mb-4">
                <CardBody>
                  <div>
                    <strong style={{ fontSize: 14, color: "#000" }}>
                      {formatMessage({ defaultMessage: "Thiết lập hạng" })}
                    </strong>
                  </div>
                  <hr />
                  <RankConfig
                    values={values}
                    errors={errors}
                    touched={touched}
                    formatMessage={formatMessage}
                    setFieldValue={setFieldValue}
                    setFieldTouched={setFieldTouched}
                  />
                </CardBody>
              </Card>
              <Card className="mb-4">
                <CardBody>
                  <div>
                    <strong style={{ fontSize: 14, color: "#000" }}>
                      {formatMessage({ defaultMessage: "Thiết lập khác" })}
                    </strong>
                  </div>
                  <hr />
                  <OtherConfig
                    values={values}
                    errors={errors}
                    touched={touched}
                    formatMessage={formatMessage}
                    setFieldValue={setFieldValue}
                    setFieldTouched={setFieldTouched}
                  />
                </CardBody>
              </Card>
              <div className="d-flex justify-content-end mt-8">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting || isUpdating || !dirty}
                >
                  {isSubmitting || isUpdating ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm mr-2"
                        role="status"
                        aria-hidden="true"
                      />
                      {formatMessage({ defaultMessage: "Đang lưu..." })}
                    </>
                  ) : (
                    formatMessage({ defaultMessage: "Lưu" })
                  )}
                </Button>
              </div>
            </Form>
          );
        }}
      </Formik>

      <ErrorModal
        size={errorModal.size}
        show={errorModal.show}
        onHide={handleCloseErrorModal}
        title={errorModal.title}
        message={errorModal.message}
        actionLabel={errorModal.actionLabel}
        onAction={errorModal.onAction}
      />
    </>
  );
};

export default LoyaltyConfiguration;
