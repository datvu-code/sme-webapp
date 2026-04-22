import React, { useState } from "react";
import { Overlay, Popover } from "react-bootstrap";
import { useIntl } from "react-intl";
import { useMutation } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import NameField from "./fieldRenderers/NameField";
import BudgetField from "./fieldRenderers/BudgetField";
import ROIField from "./fieldRenderers/ROIField";
import PromotionDateField from "./fieldRenderers/PromotionDateField";
import AutoIncreaseBudgetField from "./fieldRenderers/AutoIncreaseBudgetField";
import { useCampaignFieldForm } from "../../hooks/useCampaignFieldForm";
import { calculateBudgetIncreasePreview, calculatePreview } from "../utils/previewCalculators";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import mutate_adsUpdateCampaign from "../../../../../graphql/mutate_adsUpdateCampaign";
import { validateField } from "../../BulkEdit/utils/bulkEditValidators";
import { BUDGET_MAX, BUDGET_MIN, BULK_EDIT_FIELDS } from "../../constants";
import { useSelector } from "react-redux";

const ModalEditCampaignField = ({
  show,
  onHide,
  campaign,
  field,
  target,
  onUpdate,
}) => {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();
  const { formData, handleChange } = useCampaignFieldForm(show, campaign, field);
  const [updateCampaign, { loading: isUpdating }] = useMutation(mutate_adsUpdateCampaign);
  const [fieldError, setFieldError] = useState(null);
  const { user } = useSelector((state) => state.auth);

  // Reset error khi modal mở/đóng hoặc field thay đổi
  React.useEffect(() => {
    if (show) {
      setFieldError(null);
    }
  }, [show, field]);

  const handleUpdateCampaignField = async (campaignInfo, successMessage) => {
    try {
      if (!campaign?.id) {
        addToast(
          formatMessage({ defaultMessage: "Không tìm thấy thông tin campaign" }),
          { appearance: "error" }
        );
        return false;
      }

      const finalCampaignInfo = {
        ...campaignInfo,
        id: campaign?.id,
      };

      const { data } = await updateCampaign({
        variables: {
          campaign_info: finalCampaignInfo,
          update_type: "info",
          updated_by: user?.id || "",
        },
      });

      if (data?.adsUpdateCampaign?.success) {
        addToast(
          successMessage,
          { appearance: "success" }
        );
        onHide();
        if (onUpdate) {
          onUpdate();
        }
        return true;
      } else {
        addToast(
          data?.adsUpdateCampaign?.message || formatMessage({ defaultMessage: "Cập nhật thất bại" }),
          { appearance: "error" }
        );
        onHide();
        if (onUpdate) {
          onUpdate();
        }
        return false;
      }
    } catch (error) {
      console.error(`Error updating campaign ${field}:`, error);
      addToast(
        formatMessage({ defaultMessage: "Có lỗi xảy ra khi cập nhật" }),
        { appearance: "error" }
      );
      onHide();
      if (onUpdate) {
        onUpdate();
      }
      return false;
    }
  };

  const handleSubmit = async () => {
    // Validate formData trước khi submit
    const validationError = validateField(field, formData, campaign);

    if (validationError) {
      setFieldError(validationError);
      addToast(validationError, { appearance: "error" });
      return;
    }

    // Clear error nếu validate thành công
    setFieldError(null);

    if (field === BULK_EDIT_FIELDS.NAME) {
      const campaignName = formData[BULK_EDIT_FIELDS.NAME]?.trim() || "";

      await handleUpdateCampaignField(
        { name: campaignName },
        formatMessage({ defaultMessage: "Cập nhật tên chiến dịch thành công" })
      );
      return;
    }

    if (field === BULK_EDIT_FIELDS.BUDGET) {
      const preview = calculatePreview(field, formData, campaign);
      const finalBudget = Math.round(preview?.resultValue ?? campaign?.budget ?? 0);

      if (finalBudget < BUDGET_MIN || finalBudget > BUDGET_MAX) {
        addToast(
          formatMessage({ defaultMessage: "Ngân sách phải từ 100,000 đến 99,999,999,900 đ" }),
          { appearance: "error" }
        );
        return;
      }

      await handleUpdateCampaignField(
        { budget: finalBudget },
        formatMessage({ defaultMessage: "Cập nhật ngân sách thành công" })
      );
      return;
    }

    if (field === BULK_EDIT_FIELDS.TARGET_ROI) {
      const preview = calculatePreview(field, formData, campaign);
      const finalROI = parseFloat((preview?.resultValue ?? campaign?.target_roi ?? 0).toFixed(1));

      if (finalROI < 0.1 || finalROI > 20) {
        addToast(
          formatMessage({ defaultMessage: "ROI mục tiêu phải từ 0.1 đến 20" }),
          { appearance: "error" }
        );
        return;
      }

      await handleUpdateCampaignField(
        { roas_value: finalROI },
        formatMessage({ defaultMessage: "Cập nhật ROI mục tiêu thành công" })
      );
      return;
    }

    if (field === BULK_EDIT_FIELDS.PROMOTION_DATE) {
      const reducePercent = parseInt(formData.reduceRoi || "10%") || 10;
      const remainingPercent = 100 - reducePercent; // 90, 80, hoặc 70

      const campaignInfo = {
        t_promotion_day_on: formData.enabled ? 1 : 0,
      };

      if (formData.enabled) {
        campaignInfo.t_pd_roas_bid_multiplier = remainingPercent; // 90, 80, hoặc 70
        campaignInfo.t_pd_budget_increase_percent = formData.increaseBudget || 50;
        campaignInfo.t_pd_increase_limit = formData.increaseLimit || 1;
      }

      await handleUpdateCampaignField(
        campaignInfo,
        formatMessage({ defaultMessage: "Cập nhật ngày khuyến mãi thành công" })
      );
      return;
    }

    if (field === BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET) {
      const campaignInfo = {
        t_auto_budget_enabled: formData.enabled ? 1 : 0,
      };

      if (formData.enabled) {
        campaignInfo.t_budget_increase_percent = formData.increaseBudget || 50;
        campaignInfo.t_increase_limit = formData.increaseLimit || 1;
      }

      await handleUpdateCampaignField(
        campaignInfo,
        formatMessage({ defaultMessage: "Cập nhật tự động tăng ngân sách thành công" })
      );
      return;
    }
    onHide();
  };

  const renderFieldContent = () => {
    switch (field) {
      case BULK_EDIT_FIELDS.NAME:
        return <NameField formData={formData} onChange={handleChange} />;
      case BULK_EDIT_FIELDS.BUDGET:
        return (
          <BudgetField
            formData={formData}
            onChange={handleChange}
            error={fieldError}
            onValidate={(field, error) => setFieldError(error)}
          />
        );
      case BULK_EDIT_FIELDS.TARGET_ROI:
        return (
          <ROIField
            formData={formData}
            onChange={handleChange}
            error={fieldError}
            onValidate={(field, error) => setFieldError(error)}
          />
        );
      case BULK_EDIT_FIELDS.PROMOTION_DATE:
        return <PromotionDateField formData={formData} onChange={handleChange} campaign={campaign} />;
      case BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET:
        return <AutoIncreaseBudgetField formData={formData} onChange={handleChange} />;
      default:
        return null;
    }
  };

  const getFieldTitle = () => {
    const titles = {
      [BULK_EDIT_FIELDS.NAME]: formatMessage({ defaultMessage: "Điều chỉnh tên chiến dịch" }),
      [BULK_EDIT_FIELDS.BUDGET]: formatMessage({ defaultMessage: "Điều chỉnh ngân sách" }),
      [BULK_EDIT_FIELDS.TARGET_ROI]: formatMessage({ defaultMessage: "Điều chỉnh ROI mục tiêu" }),
      [BULK_EDIT_FIELDS.PROMOTION_DATE]: formatMessage({ defaultMessage: "Điều chỉnh ngày khuyến mãi" }),
      [BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET]: formatMessage({ defaultMessage: "Điều chỉnh tự động tăng ngân sách" }),
    };
    return titles[field] || "";
  };

  const preview = field === BULK_EDIT_FIELDS.BUDGET || field === BULK_EDIT_FIELDS.TARGET_ROI
    ? calculatePreview(field, formData, campaign)
    : calculateBudgetIncreasePreview(field, formData, campaign);

  // Không hiển thị preview nếu là "cố định" (fixed)
  const shouldShowPreview = preview && (
    field !== BULK_EDIT_FIELDS.BUDGET && field !== BULK_EDIT_FIELDS.TARGET_ROI
      ? true
      : formData.adjustmentType !== "fixed"
  );

  const overlayShow = Boolean(show && target);

  return (
    <>
      <LoadingDialog show={isUpdating} />
      <Overlay
        show={overlayShow}
        target={target}
        placement="auto"
        rootClose
        onHide={onHide}
        container={typeof document !== "undefined" ? document.body : undefined}
      >
        <Popover
          id={`popover-edit-campaign-${campaign?.id}-${field}`}
          className="mt-2 modal-edit-campaign-field"
          style={{ minWidth: 320, maxWidth: 480 }}
        >
          <Popover.Title as="h6" className="d-flex align-items-center justify-content-between p-3 mb-0 border-bottom">
            <span>{getFieldTitle()}</span>
            <button type="button" className="close" onClick={onHide} aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </Popover.Title>
          <Popover.Content className="p-3" style={{ maxHeight: "70vh", overflowY: "auto" }}>
            {renderFieldContent()}
            {shouldShowPreview && (
              <div className="mt-4 p-3 bg-light rounded">
                <p className="mb-0 text-dark">
                  {preview.text}
                </p>
              </div>
            )}
            <div className="d-flex justify-content-end mt-4 pt-3 border-top">
              <button
                type="button"
                className="btn btn-light btn-elevate mr-3"
                onClick={onHide}
                disabled={isUpdating}
              >
                {formatMessage({ defaultMessage: "Hủy" })}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-elevate"
                onClick={handleSubmit}
                disabled={isUpdating}
              >
                {formatMessage({ defaultMessage: "Cập nhật" })}
              </button>
            </div>
          </Popover.Content>
        </Popover>
      </Overlay>
    </>
  );
};

export default ModalEditCampaignField;
