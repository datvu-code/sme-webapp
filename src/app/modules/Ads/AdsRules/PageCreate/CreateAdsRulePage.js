import React, { Fragment, useLayoutEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { useIntl } from "react-intl";
import { useHistory } from "react-router-dom";
import { useSubheader } from "../../../../../_metronic/layout";
import { ADS_ROUTES } from "../../../../../_metronic/layout/components/aside/routes";
import LoadingDialog from "../../../Products/product-edit/LoadingDialog";
import { ModalConfirmBack } from "../components";
import { MutationAdsRuleForm } from "../components/form";
import { initialValuesCreateAdsRule } from "../constants";
import { useChannelOptions, useCreateRule } from "../hooks";
import { useSelector } from "react-redux";

const CreateAdsRulePage = () => {
  const { setBreadcrumbs } = useSubheader();
  const { formatMessage } = useIntl();
  const history = useHistory();
  const { channelOptions } = useChannelOptions();
  const { user } = useSelector((state) => state.auth);

  const { onCreateRule, onSaveRule, loading } = useCreateRule({
    onSuccess: (data) => {
      history.push(
        `${ADS_ROUTES.RULES_EDIT.replace(
          ":id",
          data?.adsSaveRuleAdjustment?.data.id
        )}`
      );
    },
  });
  const [showModalConfirmBack, setShowModalConfirmBack] = useState(false);

  const title = useMemo(() => {
    return formatMessage({ defaultMessage: "Tạo quy tắc" });
  }, [formatMessage]);

  useLayoutEffect(() => {
    setBreadcrumbs([{ title: title }]);
  }, [setBreadcrumbs, title]);

  const handleGoBack = () => {
    history.push(ADS_ROUTES.RULES);
  };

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

  const initialValues = useMemo(() => {
    return initialValuesCreateAdsRule(channelOptions);
  }, [channelOptions]);

  return (
    <Fragment>
      <Helmet titleTemplate={title + " - UpS"} defaultTitle={title + " - UpS"}>
        <meta name="description" content={title + " - UpS"} />
      </Helmet>
      <div className="d-flex flex-column">
        <MutationAdsRuleForm
          initialValues={initialValues}
          onSubmit={handleSubmit}
          mode="create"
          onSave={handleSave}
          onCancel={() => setShowModalConfirmBack(true)}
        />
      </div>
      <LoadingDialog show={loading} />

      <ModalConfirmBack
        show={showModalConfirmBack}
        onHide={() => setShowModalConfirmBack(false)}
        onConfirm={handleGoBack}
      />
    </Fragment>
  );
};

export { CreateAdsRulePage };
