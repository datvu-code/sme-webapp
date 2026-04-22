import { useIntl } from "react-intl";

export const useStatusAffiliateCampaign = () => {
  const { formatMessage } = useIntl();

  return {
    ALL: {
      label: formatMessage({ defaultMessage: "Tất cả" }),
      value: "all",
    },
    PENDING: {
      label: formatMessage({ defaultMessage: "Sắp diễn ra" }),
      value: "pending",
    },
    ACTIVE: {
      label: formatMessage({ defaultMessage: "Đang diễn ra" }),
      value: "active",
    },
    COMPLETE: {
      label: formatMessage({ defaultMessage: "Hoàn thành" }),
      value: "completed",
    },
  };
};
