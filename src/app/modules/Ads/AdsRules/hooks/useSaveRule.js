import { useMutation } from "@apollo/client";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import mutate_adsSaveRuleAdjustment from "../../../../../graphql/mutate_adsSaveRuleAdjustment";
import { UpdateRuleMapper } from "../mappers";

export const useSaveRule = ({ onSuccess, onError }) => {
  const { addToast } = useToasts();
  const { formatMessage } = useIntl();
  const [createRuleMutation, { loading }] = useMutation(
    mutate_adsSaveRuleAdjustment,
    {
      errorPolicy: "none",
      awaitRefetchQueries: true,
      refetchQueries: ["query_adsGetListRuleAdjustment"],
      onCompleted: (data) => {
        if (data?.adsSaveRuleAdjustment?.success) {
          addToast(
            formatMessage({ defaultMessage: "Cập nhật quy tắc thành công" }),
            {
              appearance: "success",
            }
          );
          onSuccess && onSuccess(data);
        } else {
          addToast(
            data?.adsSaveRuleAdjustment?.message ??
              formatMessage({ defaultMessage: "Cập nhật quy tắc thất bại" }),
            { appearance: "error" }
          );
          onError && onError(data);
        }
      },
      onError: (error) => {
        const errorMessage =
          error?.graphQLErrors?.[0]?.message ||
          error?.message ||
          formatMessage({ defaultMessage: "Cập nhật quy tắc thất bại" });

        addToast(errorMessage, {
          appearance: "error",
        });
        onError && onError(error);
      },
    }
  );

  const onSaveRule = (values, id) => {
    const mappedValues = UpdateRuleMapper.mapToModel(values);
    const ruleAdjustment = {
      ...mappedValues,
      id: id,
    };
    createRuleMutation({
      variables: {
        rule_adjustment: ruleAdjustment,
      },
    });
  };

  return {
    onSaveRule,
    loading,
  };
};
