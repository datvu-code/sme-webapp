import { useQuery, useMutation } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import { useIntl } from "react-intl";
import { useState } from "react";
import query_lsGetLoyaltyConfig from "../../../../graphql/query_lsGetLoyaltyConfig";
import mutate_lsUpdateLoyaltyConfig from "../../../../graphql/mutate_lsUpdateLoyaltyConfig";
import dayjs from "dayjs";
import { useHistory } from "react-router-dom";

export const useLoyaltyConfigForm = () => {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();
  const { push } = useHistory();
  const [errorModal, setErrorModal] = useState({
    show: false,
    size: "",
    title: "",
    message: "",
    actionLabel: "",
    onAction: null,
  });

  const {
    data: loyaltyConfigData,
    loading: isLoadingConfig,
    error: configError,
    refetch: refetchConfig,
  } = useQuery(query_lsGetLoyaltyConfig, {
    fetchPolicy: "cache-and-network",
    onError: (error) => {
      setErrorModal({
        show: true,
        title: formatMessage({ defaultMessage: "Lỗi tải dữ liệu" }),
        message: formatMessage({
          defaultMessage: "Không thể tải cấu hình khách hàng thân thiết.",
        }),
      });
    },
  });

  const [updateLoyaltyConfig, { loading: isUpdating }] = useMutation(
    mutate_lsUpdateLoyaltyConfig
  );

  const getInitialFormValues = () => {
    const config = loyaltyConfigData?.lsGetLoyaltyConfig?.data;
    if (loyaltyConfigData?.lsGetLoyaltyConfig?.success && config) {
      const hasExpiryDate = config.expiredAt && config.expiredAt !== "never";
      const expiryType = hasExpiryDate ? "yearly" : "never";

      return {
        isActiveCustomer: String(config.isActiveCustomer),
        isActiveLoyalty: config.isActiveLoyalty,
        isInitCustomer: String(config.isInitCustomer),
        pointExpiryType: {
          value: expiryType,
          label:
            expiryType === "never"
              ? "Không bao giờ hết hạn"
              : "Hết hạn cố định hàng năm",
        },
        expiredAt: hasExpiryDate ? dayjs(config.expiredAt).toDate() : null,
        isActiveEarnAll: config.isActiveEarnAll || false,
        rankType: config.rankType || "spending",
      };
    }
    return {
      isActiveCustomer: "1",
      isActiveLoyalty: true,
      isInitCustomer: "1",
      pointExpiryType: {
        value: "never",
        label: "Không bao giờ hết hạn",
      },
      expiredAt: null,
      isActiveEarnAll: false,
      rankType: "spending",
    };
  };

  const handleFormSubmit = async (formValues, { setSubmitting, resetForm }) => {
    try {
      const pointExpiryTypeValue =
        typeof formValues.pointExpiryType === "object"
          ? formValues.pointExpiryType?.value
          : formValues.pointExpiryType;
      if (pointExpiryTypeValue === "yearly" && !formValues.expiredAt) {
        addToast(
          formatMessage({ defaultMessage: "Vui lòng chọn ngày hết hạn!" }),
          { appearance: "error" }
        );
        return;
      }

      const mutationInput = {
        isActiveCustomer: parseInt(formValues.isActiveCustomer, 10),
        isActiveLoyalty: formValues.isActiveLoyalty,
        isInitCustomer: parseInt(formValues.isInitCustomer, 10),
        isActiveEarnAll: formValues.isActiveEarnAll,
        expiredAt: pointExpiryTypeValue === "never" ? null : formValues.expiredAt,
        rankType: formValues.rankType,
      };
      const mutationResult = await updateLoyaltyConfig({
        variables: { updateLoyaltyConfigInput: mutationInput },
      });

      const responseData = mutationResult.data?.lsUpdateLoyaltyConfig;
      if (!responseData) {
        throw new Error("Không có dữ liệu phản hồi từ server");
      }

      const { success, code, message } = responseData;

      if (success === true && (!code)) {
        addToast(
          formatMessage({ defaultMessage: "Cập nhật cấu hình thành công!" }),
          { appearance: "success" }
        );
        await refetchConfig();
        resetForm({ values: getInitialFormValues() });
        return;
      }

      else if (code === "ERROR_001") {
        const errorMessage = message || formatMessage({
          defaultMessage: "Có lỗi xảy ra khi cập nhật cấu hình!",
        });
        setErrorModal({
          show: true,
          title: formatMessage({ defaultMessage: "Thiết lập hạng thành viên" }),
          message: errorMessage,
          size: "sm",
          actionLabel: formatMessage({
            defaultMessage: "Đi tới hạng thành viên",
          }),
          onAction: () => {
            window.open("/loyalty/ranks", "_blank");
          },
        });
        return;
      }

      else if (code === "ERROR_002") {
        const errorMessage = message || formatMessage({
          defaultMessage: "Có lỗi xảy ra khi cập nhật cấu hình!",
        });
        setErrorModal({
          show: true,
          title: formatMessage({ defaultMessage: "Kích hoạt thủ công" }),
          message: errorMessage,
          size: "sm",
          actionLabel: formatMessage({
            defaultMessage: "Đi tới danh sách chương trình",
          }),
          onAction: () => {
            window.open("/loyalty/program-list?status=active", "_blank");
          },
        });
        return;
      }
      if (!success) {
        const errorMessage = message || formatMessage({
          defaultMessage: "Có lỗi xảy ra khi cập nhật cấu hình!",
        });
        addToast(errorMessage, { appearance: "error" });
        return;
      }
    } catch (error) {
      const errorMessage =
        error.message ||
        formatMessage({
          defaultMessage: "Có lỗi xảy ra khi cập nhật cấu hình!",
        });
      addToast(errorMessage, { appearance: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseErrorModal = () => {
    setErrorModal({
      show: false,
      title: "",
      message: "",
      actionLabel: "",
      onAction: () => {},
    });
  };

  return {
    loyaltyConfigData,
    isLoadingConfig,
    configError,
    refetchConfig,
    isUpdating,
    getInitialFormValues,
    handleFormSubmit,
    formatMessage,
    errorModal,
    handleCloseErrorModal,
  };
};
