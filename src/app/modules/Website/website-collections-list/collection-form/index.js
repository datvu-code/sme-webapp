import { Formik } from "formik";
import React, { useLayoutEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useHistory, useParams } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import { Helmet } from "react-helmet";
import { useSubheader } from "../../../../../_metronic/layout";
import {
  GeneralInfoSection,
  CollectionTypeSection,
  ProductSection,
  ConditionRulesSection,
  SEOSection,
  ModalConfirmBack,
  DisplaySection,
  BannerSection,
  COLLECTION_FORM_SCRIPT,
} from "./components";
import {
  validationCollectionFormSchema,
} from "./schemas/collectionFormSchema";
import {
  mapFormToCreatePayload,
} from "./schemas/collectionFormMapper";
import {
  getDefaultInitialValues,
  mapApiToFormValues,
} from "./schemas/collectionFormInitialValues";
import { handleCreateCollection, handleUpdateCollection } from "../../api/collections/mutation";
import { handleGetCollections } from "../../api/collections/query";
import styles from "./styles/CollectionFormPage.module.css";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import LoadingDialog from "../../../Products/product-edit/LoadingDialog";

const CollectionFormPage = () => {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();
  const history = useHistory();
  const { id } = useParams();
  const { setBreadcrumbs } = useSubheader();

  const isEditMode = !!id;
  const [loading, setLoading] = useState(isEditMode);
  const [showModalConfirmBack, setShowModalConfirmBack] = useState(false);
  const [collectionData, setCollectionData] = useState(null);

  // Fetch collection data nếu là edit mode
  React.useEffect(() => {
    if (isEditMode && id) {
      const fetchCollection = async () => {
        try {
          setLoading(true);
          const result = await handleGetCollections(
            { filter: { id: { eq: id } } },
            (errorMessage) => {
              addToast(errorMessage, { appearance: 'error' });
            }
          );

          if (result?.items && result.items.length > 0) {
            setCollectionData(result.items[0]);
          }
        } catch (error) {
          addToast('Lấy thông tin collection thất bại', { appearance: 'error' });
        } finally {
          setLoading(false);
        }
      };

      fetchCollection();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEditMode]);

  const initialValues = useMemo(() => {
    if (isEditMode && collectionData) {
      return mapApiToFormValues(collectionData);
    }
    return getDefaultInitialValues();
  }, [isEditMode, collectionData]);

  const titleCrumb = isEditMode
    ? formatMessage({ defaultMessage: "Chỉnh sửa collection" })
    : formatMessage({ defaultMessage: "Tạo collection" });

  useLayoutEffect(() => {
    setBreadcrumbs([
      {
        title: titleCrumb,
      },
    ]);
  }, [titleCrumb, setBreadcrumbs]);

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      // Build payload
      const payload = mapFormToCreatePayload(values);

      // Validate MANUAL collection phải có productIds
      if (payload.collectionType === 'MANUAL' && (!payload.productIds || payload.productIds.length === 0)) {
        addToast(
          formatMessage({ defaultMessage: "Collection thủ công phải có ít nhất 1 sản phẩm" }),
          { appearance: 'error' }
        );
        setSubmitting(false);
        return;
      }

      let result;
      if (isEditMode) {
        result = await handleUpdateCollection(
          { ...payload, id },
          (errorMessage) => {
            addToast(errorMessage, { appearance: 'error' });
          }
        );
      } else {
        result = await handleCreateCollection(
          payload,
          (errorMessage) => {
            addToast(errorMessage, { appearance: 'error' });
          }
        );
      }

      if (result) {
        if (isEditMode) {
          addToast(
            formatMessage({ defaultMessage: "Cập nhật collection thành công" }),
            { appearance: 'success' }
          );
        } else {
          addToast(
            formatMessage({ defaultMessage: "Tạo collection thành công" }),
            { appearance: 'success' }
          );
        }
        // Navigate back to list
        history.push('/website/collections');
      }
    } catch (error) {
      if (isEditMode) {
        addToast(
          formatMessage({ defaultMessage: "Cập nhật collection thất bại" }),
          { appearance: 'error' }
        );
      } else {
        addToast(
          formatMessage({ defaultMessage: "Tạo collection thất bại" }),
          { appearance: 'error' }
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingDialog show={loading} />;
  }

  return (
    <>
      <Helmet
        titleTemplate={titleCrumb + " - UpS"}
        defaultTitle={titleCrumb + " - UpS"}
      >
        <meta name="description" content={titleCrumb + " - UpS"} />
      </Helmet>
      <Formik
        initialValues={initialValues}
        validationSchema={validationCollectionFormSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {(formik) => {
          const { isSubmitting, handleSubmit, isValid, dirty, values } = formik;

          const isManual = values[COLLECTION_FORM_SCRIPT.collectionType] === 'MANUAL';
          const isAutomatic = values[COLLECTION_FORM_SCRIPT.collectionType] === 'AUTOMATIC';
          const productIds = values[COLLECTION_FORM_SCRIPT.productIds] || [];
          const hasProducts = productIds.length > 0;

          const isManualWithoutProducts = isManual && !hasProducts;
          const isSubmitDisabled = isSubmitting || !isValid || !dirty || isManualWithoutProducts;

          return (
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-9 d-flex flex-column">
                  <GeneralInfoSection isEditMode={isEditMode} />
                  <CollectionTypeSection />
                  {isManual && <ProductSection />}
                  {isAutomatic && <ConditionRulesSection />}
                  <SEOSection />
                  <Card className={styles.footerCard}>
                    <CardBody
                      className="d-flex align-items-center justify-content-end"
                      style={{ gap: "16px" }}
                    >
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={isSubmitting}
                        onClick={() => setShowModalConfirmBack(true)}
                      >
                        {formatMessage({ defaultMessage: "Hủy" })}
                      </button>

                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isSubmitDisabled}
                      >
                        {isEditMode
                          ? formatMessage({ defaultMessage: "Cập nhật" })
                          : formatMessage({ defaultMessage: "Tạo collection" })}
                      </button>
                    </CardBody>
                  </Card>
                </div>

                {/* Right column: display + banner */}
                <div className="col-3 d-flex flex-column" style={{ gap: "16px" }}>
                  <DisplaySection />
                  <BannerSection
                    value={{
                      bannerImages: values[COLLECTION_FORM_SCRIPT.bannerAssets] || [],
                      featuredImageId: values[COLLECTION_FORM_SCRIPT.featuredAssetId] || undefined,
                    }}
                    onChange={({ bannerImages, featuredImageId }) => {
                      formik.setFieldValue(COLLECTION_FORM_SCRIPT.bannerAssets, bannerImages);
                      formik.setFieldValue(
                        COLLECTION_FORM_SCRIPT.assetIds,
                        bannerImages.map((b) => b.id)
                      );
                      formik.setFieldValue(
                        COLLECTION_FORM_SCRIPT.featuredAssetId,
                        featuredImageId || ""
                      );
                    }}
                  />
                </div>
              </div>
            </form>
          );
        }}
      </Formik>

      <ModalConfirmBack
        show={showModalConfirmBack}
        onHide={() => setShowModalConfirmBack(false)}
        onConfirm={() => history.push('/website/collections')}
      />
    </>
  );
};

export default CollectionFormPage;
