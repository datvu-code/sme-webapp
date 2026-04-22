import { useMutation } from "@apollo/client";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import mutate_adsSaveRuleAdjustment from "../../../../../graphql/mutate_adsSaveRuleAdjustment";
import { MutationRuleMapper } from "../mappers";

export const useCreateRule = ({ onSuccess, onError }) => {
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
            formatMessage({ defaultMessage: "Tạo quy tắc thành công" }),
            {
              appearance: "success",
            }
          );
          onSuccess && onSuccess(data);
        } else {
          addToast(
            data?.adsSaveRuleAdjustment?.message ??
              formatMessage({ defaultMessage: "Tạo quy tắc thất bại" }),
            { appearance: "error" }
          );
          onError && onError(data);
        }
      },
      onError: (error) => {
        const errorMessage =
          error?.graphQLErrors?.[0]?.message ||
          error?.message ||
          formatMessage({ defaultMessage: "Tạo quy tắc thất bại" });

        addToast(errorMessage, {
          appearance: "error",
        });
        onError && onError(error);
      },
    }
  );

  const onCreateRule = (values) => {
    const mappedValues = MutationRuleMapper.mapToModel(values);
    const newValues = {
      ...mappedValues,
      status: 1,
    };

    createRuleMutation({
      variables: {
        rule_adjustment: newValues,
      },
    });
  };

  const onSaveRule = (values) => {
    const mappedValues = MutationRuleMapper.mapToModel(values);
    createRuleMutation({
      variables: {
        rule_adjustment: mappedValues,
      },
    });
  };

  return {
    onCreateRule,
    onSaveRule,
    loading,
  };
};
