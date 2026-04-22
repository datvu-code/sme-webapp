import React, { Fragment, useLayoutEffect, useMemo, useState } from "react";
import { useSubheader } from "../../../../../_metronic/layout";
import { useIntl } from "react-intl";
import { Helmet } from "react-helmet";
import {
  ADS_RULE_SCRIPT,
  ModalConfirmBack,
  MutationAdsRuleForm,
  MutationAdsRuleSkeleton,
} from "../components";
import {
  initValuesAutoBudgetConfigItem,
  initValuesConditionalConfigItem,
} from "../constants/InitValues";
import { useHistory, useParams } from "react-router-dom";
import { ADS_ROUTES } from "../../../../../_metronic/layout/components/aside/routes";
import { useGetRule, useSaveRule } from "../hooks";
import LoadingDialog from "../../../Products/product-edit/LoadingDialog";
import _ from "lodash";
import { useSelector } from "react-redux";

const EditAdsRulePage = () => {
  const { setBreadcrumbs } = useSubheader();
  const { formatMessage } = useIntl();
  const { id } = useParams();

  const history = useHistory();
  const { ruleData, loading } = useGetRule({ id: Number(id) });
  const { user } = useSelector((state) => state.auth);
  const { onSaveRule, loading: loadingSaveRule } = useSaveRule({
    onSuccess: () => {
      history.push(ADS_ROUTES.RULES);
    },
  });
  const [modalVisible, setModalVisible] = useState(false);

  const title = useMemo(() => {
    return formatMessage({ defaultMessage: "Chỉnh sửa quy tắc" });
  }, [formatMessage]);

  useLayoutEffect(() => {
    setBreadcrumbs([{ title: title }]);
  }, [setBreadcrumbs, title]);

  const handleSubmit = (values) => {
    const newValues = {
      ...values,
      created_by: user?.id,
    };
    onSaveRule(newValues, Number(id));
  };

  const handleGoBack = () => {
    history.push(ADS_ROUTES.RULES);
  };

  const getInitValues = () => {
    const autoBudgetItems = _.get(
      ruleData,
      ADS_RULE_SCRIPT.auto_budget_config_items,
      []
    );
    const conditionalItems = _.get(
      ruleData,
      ADS_RULE_SCRIPT.conditional_config_items,
      []
    );

    const nameBudgetItems = ADS_RULE_SCRIPT.auto_budget_config_items;
    const nameConditionItems = ADS_RULE_SCRIPT.conditional_config_items;

    return {
      ...ruleData,
      [nameBudgetItems]: _.isEmpty(autoBudgetItems)
        ? [initValuesAutoBudgetConfigItem]
        : autoBudgetItems,
      [nameConditionItems]: _.isEmpty(conditionalItems)
        ? [initValuesConditionalConfigItem]
        : conditionalItems,
    };
  };

  return (
    <Fragment>
      <Helmet titleTemplate={title + " - UpS"} defaultTitle={title + " - UpS"}>
        <meta name="description" content={title + " - UpS"} />
      </Helmet>

      <LoadingDialog show={loading || loadingSaveRule} />

      <div className="d-flex flex-column">
        {loading ? (
          <MutationAdsRuleSkeleton />
        ) : (
          <MutationAdsRuleForm
            initialValues={getInitValues() || {}}
            onSubmit={handleSubmit}
            mode="edit"
            onCancel={() => setModalVisible(true)}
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

export { EditAdsRulePage };
