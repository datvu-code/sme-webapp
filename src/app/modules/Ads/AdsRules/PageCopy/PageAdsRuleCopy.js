import React, { Fragment, useLayoutEffect, useMemo, useState } from "react";
import { useSubheader } from "../../../../../_metronic/layout";
import { useIntl } from "react-intl";
import { Helmet } from "react-helmet";
import {
  ModalConfirmBack,
  MutationAdsRuleForm,
  MutationAdsRuleSkeleton,
} from "../components";
import { useHistory, useParams } from "react-router-dom";
import { ADS_ROUTES } from "../../../../../_metronic/layout/components/aside/routes";
import { useCreateRule, useGetRule } from "../hooks";
import LoadingDialog from "../../../Products/product-edit/LoadingDialog";
import { getInitValuesForCopy } from "../constants";
import { useSelector } from "react-redux";

const PageAdsRuleCopy = () => {
  const { setBreadcrumbs } = useSubheader();
  const { formatMessage } = useIntl();
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);


  const history = useHistory();
  const { ruleData, loading } = useGetRule({ id: Number(id) });
  const { onCreateRule, onSaveRule, loading: loadingCreateRule } = useCreateRule({
    onSuccess: (data) => {
      history.push(
        `${ADS_ROUTES.RULES_EDIT.replace(
          ":id",
          data?.adsSaveRuleAdjustment?.data.id
        )}`
      );
    },
  });
  const [modalVisible, setModalVisible] = useState(false);

  const title = useMemo(() => {
    return formatMessage({ defaultMessage: "Sao chép quy tắc" });
  }, [formatMessage]);

  useLayoutEffect(() => {
    setBreadcrumbs([{ title: title }]);
  }, [setBreadcrumbs, title]);

  const handleSubmit = (values) => {
    const newValues = {
      ...values,
      created_by: user?.id,
    };
    onCreateRule(newValues);
  };

  const handleSave = (values) => {
    const newValues = {
      ...values,
      created_by: user?.id,
    };
    onSaveRule(newValues);
  };

  const handleGoBack = () => {
    history.push(ADS_ROUTES.RULES);
  };

  const initialValues = useMemo(() => {
    return getInitValuesForCopy(ruleData) || {};
  }, [ruleData]);

  return (
    <Fragment>
      <Helmet titleTemplate={title + " - UpS"} defaultTitle={title + " - UpS"}>
        <meta name="description" content={title + " - UpS"} />
      </Helmet>

      <LoadingDialog show={loading || loadingCreateRule} />

      <div className="d-flex flex-column">
        {loading ? (
          <MutationAdsRuleSkeleton />
        ) : (
          <MutationAdsRuleForm
            initialValues={initialValues}
            onSubmit={handleSubmit}
            mode="create"
            onCancel={() => setModalVisible(true)}
            onSave={handleSave}
          />
        )}
      </div>

      <ModalConfirmBack
        show={modalVisible}
        onHide={() => setModalVisible(false)}
        onConfirm={handleGoBack}
      />
    </Fragment>
  );
};

export { PageAdsRuleCopy };
