import { Formik } from "formik";
import React, { useLayoutEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import {
  map_api_data_to_initial_values,
  validationEditSchema,
} from "../schemas";
import {
  BudgetField,
  InfoCampaignField,
  PromoteTypeField,
  ScheduleField,
  PromotionDayField,
  PlanCard,
  ProductSection,
  ModalConfirmBack,
  EDIT_CAMPAIGN_SCRIPT,
} from "./components";
import styles from "./styles/EditCampaignPage.module.css";
import { useMutation, useQuery } from "@apollo/client";
import query_adsGetCampaign from "../../../../graphql/query_adsGetCampaign";
import query_scGetSmeProductByListId from "../../../../graphql/query_scGetSmeProductByListId4";
import { useParams, useHistory } from "react-router-dom";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import mutate_adsUpdateCampaign from "../../../../graphql/mutate_adsUpdateCampaign";
import { useToasts } from "react-toast-notifications";
import { editCampaignMapper } from "./mapper";
import { Helmet } from "react-helmet";
import { useSubheader } from "../../../../_metronic/layout";
import { ADS_ROUTES } from "../../../../_metronic/layout/components/aside/routes";
import { OBJECT_CAMPAIGN_TYPE_PRODUCT } from "../constants";
import { useSelector } from "react-redux";

const EditCampaignPage = () => {
  const { formatMessage } = useIntl();
  const { id } = useParams();
  const { addToast } = useToasts();
  const history = useHistory();
  const { user } = useSelector((state) => state.auth);
  const { setBreadcrumbs } = useSubheader();

  const [showModalConfirmBack, setShowModalConfirmBack] = useState(false);
  const { data, loading: loadingCampaign, refetch: refetchCampaign } = useQuery(
    query_adsGetCampaign,
    {
      variables: {
        campaign_id: Number(id),
      },
      fetchPolicy: "network-only",
    }
  );

  const [updateCampaign, { loading: loadingUpdateCampaign }] = useMutation(
    mutate_adsUpdateCampaign,
    {
      awaitRefetchQueries: true,
      onCompleted: (data) => {
        if (data?.adsUpdateCampaign?.success) {
          addToast(formatMessage({ defaultMessage: "Cập nhật thành công" }), {
            appearance: "success",
          });
          refetchCampaign();
        } else {
          addToast(
            data?.adsUpdateCampaign?.message ||
              formatMessage({ defaultMessage: "Cập nhật thất bại" }),
            { appearance: "error" }
          );
          refetchCampaign();
        }
      },
      onError: () => {
        addToast(formatMessage({ defaultMessage: "Cập nhật thất bại" }), {
          appearance: "error",
        });
        refetchCampaign();
      },
    }
  );

  const campaignData = data?.adsGetCampaign?.data;

  // Fetch products nếu là product campaign và có t_item_group_ids
  const itemGroupIds = campaignData?.t_item_group_ids || [];
  const listProductIds = useMemo(() => {
    if (!itemGroupIds?.length) return null;
    return itemGroupIds.map(String).filter(Boolean);
  }, [itemGroupIds]);

  const { data: smeProductsData } = useQuery(query_scGetSmeProductByListId, {
    variables: {
      list_ref_product_id: listProductIds,
    },
    skip: !listProductIds || listProductIds.length === 0,
    fetchPolicy: "network-only",
  });

  const initialValues = useMemo(() => {
    if (!campaignData) return undefined;

    const baseValues = map_api_data_to_initial_values(campaignData);

    if (
      smeProductsData?.scGetSmeProductByListId &&
      smeProductsData.scGetSmeProductByListId.length > 0
    ) {
      return {
        ...baseValues,
        [EDIT_CAMPAIGN_SCRIPT.selected_products]:
          smeProductsData.scGetSmeProductByListId,
      };
    }

    return baseValues;
  }, [campaignData, smeProductsData]);

  const handleSubmit = async (values) => {
    const campaignInfo = editCampaignMapper(values);
    const isProduct =
      values[EDIT_CAMPAIGN_SCRIPT.objective_type] ===
      OBJECT_CAMPAIGN_TYPE_PRODUCT;

    if (
      isProduct &&
      (!campaignInfo.t_item_group_ids ||
        campaignInfo.t_item_group_ids.length === 0)
    ) {
      addToast(
        formatMessage({ defaultMessage: "Cần chọn ít nhất 1 sản phẩm" }),
        {
          appearance: "error",
        }
      );
      return;
    }

    const value = {
      ...campaignInfo,
      id: Number(id),
    };
    updateCampaign({
      variables: {
        campaign_info: value,
        update_type: "info",
        updated_by: user?.id || "",
      },
    });
  };

  const titleCrumb = formatMessage({ defaultMessage: "Chỉnh sửa chiến dịch" });

  useLayoutEffect(() => {
    setBreadcrumbs([
      {
        title: titleCrumb,
      },
    ]);
  }, []);

  if (loadingCampaign) {
    return <LoadingDialog show={loadingCampaign} />;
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
        validationSchema={validationEditSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {(formik) => {
          const { isSubmitting, handleSubmit, isValid, dirty, values } = formik;

          const isProduct =
            values[EDIT_CAMPAIGN_SCRIPT.objective_type] ===
            OBJECT_CAMPAIGN_TYPE_PRODUCT;

          const selectedProducts =
            values[EDIT_CAMPAIGN_SCRIPT.selected_products] || [];
          const hasSelectedProducts = selectedProducts.length > 0;

          const isProductCampaignWithoutProducts =
            isProduct && !hasSelectedProducts;

          return (
            <form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-9 d-flex flex-column">
                  <PromoteTypeField />
                  {isProduct && <ProductSection />}
                  <BudgetField />
                  {/* <AdTemplateSection /> */}
                  <PromotionDayField />
                  <ScheduleField />
                  <InfoCampaignField />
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
                        disabled={
                          isSubmitting ||
                          !isValid ||
                          !dirty ||
                          loadingUpdateCampaign ||
                          isProductCampaignWithoutProducts
                        }
                      >
                        {formatMessage({ defaultMessage: "Cập nhật" })}
                      </button>
                    </CardBody>
                  </Card>
                </div>
                <div className="col-3">
                  <PlanCard />
                </div>
              </div>
            </form>
          );
        }}
      </Formik>

      <LoadingDialog show={loadingUpdateCampaign} />

      <ModalConfirmBack
        show={showModalConfirmBack}
        onHide={() => setShowModalConfirmBack(false)}
        onConfirm={() => history.push(ADS_ROUTES.LIST)}
      />
    </>
  );
};

export { EditCampaignPage };
