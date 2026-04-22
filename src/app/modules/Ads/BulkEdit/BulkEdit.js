import React, { useState, useMemo, useEffect, useCallback, useRef, useLayoutEffect } from "react";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import { Card, CardBody, Checkbox } from "../../../../_metronic/_partials/controls";
import { useMutation, useQuery } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import Table from "rc-table";
import { getInitialFormData } from "../PageList/utils/formInitializers";
import { formatBulkUpdatePayload } from "./utils/bulkEditFormatters";
import { validateAllCampaigns, validateField } from "./utils/bulkEditValidators";
import FieldSelector from "./components/FieldSelector";
import { BudgetCell, ROICell, PromotionDateCell, AutoIncreaseBudgetCell, NameCell } from "./components/BulkEditCell";
import mutate_adsUpdateCampaign from "../../../../graphql/mutate_adsUpdateCampaign";
import query_adsGetListCampaign from "../../../../graphql/query_adsGetListCampaign";
import { BulkEditResultDialog } from "./components/BulkEditResultDialog";
import { DeleteIcon } from "./components/icon/DeleteIcon";
import { BulkActionModal } from "./components/BulkActionModal";
import { useSubheader } from "../../../../_metronic/layout";
import { ADS_ROUTES } from "../../../../_metronic/layout/components/aside/routes";
import { BULK_EDIT_FIELDS } from "../constants";
import { Helmet } from "react-helmet";
import { useSelector } from "react-redux";

const BulkEdit = () => {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();
  const history = useHistory();
  const location = useLocation();
  const { setBreadcrumbs } = useSubheader();
  const [updateCampaign, { loading: isUpdating }] = useMutation(mutate_adsUpdateCampaign);
  const { user } = useSelector((state) => state.auth);

  const campaignIds = useMemo(() => {
    return location.state?.ids || [];
  }, [location.state]);

  const { data: dataCampaigns, loading: loadingCampaigns, error: errorCampaigns } = useQuery(
    query_adsGetListCampaign,
    {
      variables: {
        page: 1,
        per_page: campaignIds.length || 1000,
        search: {
          list_campaign_id: campaignIds
        }
      },
      skip: !campaignIds || campaignIds.length === 0,
      fetchPolicy: 'network-only'
    }
  );

  const apiCampaigns = useMemo(() => {
    return dataCampaigns?.adsGetListCampaign?.data || [];
  }, [dataCampaigns]);

  const [actualCampaigns, setActualCampaigns] = useState([]);

  const hasAutoSelectedRef = useRef(false);

  const [resultData, setResultData] = useState(null);
  const [showResultDialog, setShowResultDialog] = useState(false);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [totalProgress, setTotalProgress] = useState(0);


  const [showBulkActionModal, setShowBulkActionModal] = useState(false);

  const [selectedFields, setSelectedFields] = useState({
    [BULK_EDIT_FIELDS.BUDGET]: true,
    [BULK_EDIT_FIELDS.TARGET_ROI]: true,
    [BULK_EDIT_FIELDS.PROMOTION_DATE]: false,
    [BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET]: false,
  });

  const [selectedCampaignIds, setSelectedCampaignIds] = useState([]);

  const [campaignsData, setCampaignsData] = useState({});

  const [searchKeyword, setSearchKeyword] = useState("");

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (apiCampaigns.length > 0) {
      setActualCampaigns(apiCampaigns);
    }
  }, [apiCampaigns]);

  useEffect(() => {
    if (actualCampaigns.length > 0 && !hasAutoSelectedRef.current) {
      const allIds = actualCampaigns.map((c) => c.id);
      setSelectedCampaignIds(allIds);
      hasAutoSelectedRef.current = true;
    }
  }, [actualCampaigns]);

  useEffect(() => {
    if (errorCampaigns) {
      addToast(
        formatMessage({ defaultMessage: "Không thể tải danh sách chiến dịch" }),
        { appearance: "error" }
      );
    }
  }, [errorCampaigns, addToast, formatMessage]);

  useEffect(() => {
    if (actualCampaigns && actualCampaigns.length > 0) {
      setCampaignsData(prev => {
        const newData = { ...prev };
        actualCampaigns.forEach((campaign) => {
          if (!newData[campaign.id]) {
            newData[campaign.id] = {
              [BULK_EDIT_FIELDS.REF_ID]: campaign.ref_id || "",
              [BULK_EDIT_FIELDS.NAME]: campaign.name || "",
              [BULK_EDIT_FIELDS.BUDGET]: getInitialFormData(BULK_EDIT_FIELDS.BUDGET, campaign),
              [BULK_EDIT_FIELDS.TARGET_ROI]: getInitialFormData(BULK_EDIT_FIELDS.TARGET_ROI, campaign),
              [BULK_EDIT_FIELDS.PROMOTION_DATE]: getInitialFormData(BULK_EDIT_FIELDS.PROMOTION_DATE, campaign),
              [BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET]: getInitialFormData(BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET, campaign),
            };
          }
        });
        Object.keys(newData).forEach(id => {
          if (!actualCampaigns.find(c => c.id === Number(id))) {
            delete newData[id];
          }
        });
        return newData;
      });
    }
  }, [actualCampaigns]);

  const filteredCampaigns = useMemo(() => {
    if (!searchKeyword.trim()) {
      return actualCampaigns;
    }
    const keyword = searchKeyword.toLowerCase().trim();
    return actualCampaigns.filter((campaign) =>
      campaign.name?.toLowerCase().includes(keyword)
    );
  }, [actualCampaigns, searchKeyword]);

  const isSelectAll = useMemo(() => {
    return (
      filteredCampaigns.length > 0 &&
      filteredCampaigns.every((campaign) =>
        selectedCampaignIds.includes(campaign.id)
      )
    );
  }, [filteredCampaigns, selectedCampaignIds]);

  // Tính số lượng fields đang được tick
  const selectedFieldsCount = useMemo(() => {
    return Object.values(selectedFields).filter(Boolean).length;
  }, [selectedFields]);

  const handleFieldToggle = (fieldKey) => {
    setSelectedFields((prev) => ({
      ...prev,
      [fieldKey]: !prev[fieldKey],
    }));
  };

  const handleCampaignSelect = (campaignId, checked) => {
    if (checked) {
      setSelectedCampaignIds((prev) => [...prev, campaignId]);
    } else {
      setSelectedCampaignIds((prev) => prev.filter((id) => id !== campaignId));
    }
  };

  const handleSelectAll = useCallback((e) => {
    const checked = e.target.checked;
    if (checked) {
      const allIds = filteredCampaigns.map((c) => c.id);
      setSelectedCampaignIds((prev) => {
        const newIds = [...prev];
        allIds.forEach((id) => {
          if (!newIds.includes(id)) {
            newIds.push(id);
          }
        });
        return newIds;
      });
    } else {
      const allIds = actualCampaigns.map((c) => c.id);
      setSelectedCampaignIds((prev) => prev.filter((id) => !allIds.includes(id)));
    }
  }, [filteredCampaigns, actualCampaigns]);

  const handleValueChange = useCallback((campaignId, field, key, value) => {
    let newFieldData;

    setCampaignsData((prev) => {
      const campaignData = prev[campaignId] || {};

      if (field === BULK_EDIT_FIELDS.NAME && key === BULK_EDIT_FIELDS.NAME) {
        return {
          ...prev,
          [campaignId]: {
            ...campaignData,
            [field]: value, // Lưu trực tiếp string
          },
        };
      }

      // Xử lý các field khác (nested object)
      const fieldData = campaignData[field] || {};
      newFieldData = {
        ...fieldData,
        [key]: value,
      };

      return {
        ...prev,
        [campaignId]: {
          ...campaignData,
          [field]: newFieldData,
        },
      };
    });

    // Validate giá trị mới và chỉ clear error nếu giá trị đã valid
    const campaign = actualCampaigns.find(c => c.id === campaignId);
    if (campaign && newFieldData) {
      const error = validateField(field, newFieldData, campaign);
      setErrors((prev) => {
        if (prev[campaignId]?.[field]) {
          if (!error) {
            // Giá trị mới đã valid: clear error
            const campaignErrors = prev[campaignId] || {};
            const newCampaignErrors = { ...campaignErrors };
            delete newCampaignErrors[field];
            return {
              ...prev,
              [campaignId]: Object.keys(newCampaignErrors).length > 0 ? newCampaignErrors : undefined,
            };
          }
        }
        return prev;
      });
    }
  }, [actualCampaigns]);

  const handleFieldValidation = useCallback((campaignId, field, errorMessage) => {
    setErrors((prev) => {
      const campaignErrors = prev[campaignId] || {};
      const newCampaignErrors = { ...campaignErrors };

      if (errorMessage) {
        newCampaignErrors[field] = errorMessage;
      } else {
        delete newCampaignErrors[field];
      }

      if (Object.keys(newCampaignErrors).length > 0) {
        return {
          ...prev,
          [campaignId]: newCampaignErrors,
        };
      } else {
        const newErrors = { ...prev };
        delete newErrors[campaignId];
        return newErrors;
      }
    });
  }, []);

  const handleDeleteCampaign = useCallback((campaignId) => {
    setActualCampaigns(prev => prev.filter(c => c.id !== campaignId));

    setCampaignsData(prev => {
      const newData = { ...prev };
      delete newData[campaignId];
      return newData;
    });

    setSelectedCampaignIds(prev => prev.filter(id => id !== campaignId));

    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[campaignId];
      return newErrors;
    });
  }, []);

  const handleSubmit = async () => {
    if (actualCampaigns.length === 0) {
      addToast(
        formatMessage({ defaultMessage: "Không có chiến dịch để cập nhật" }),
        { appearance: "warning" }
      );
      return;
    }

    const allCampaignIds = actualCampaigns.map(c => c.id);
    const validationErrors = validateAllCampaigns(
      campaignsData,
      allCampaignIds,
      selectedFields,
      actualCampaigns
    );

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      addToast(
        formatMessage({ defaultMessage: "Vui lòng sửa các lỗi trước khi cập nhật" }),
        { appearance: "error" }
      );
      return;
    }

    // Format payload cho TẤT CẢ campaigns
    const payload = formatBulkUpdatePayload(
      campaignsData,
      allCampaignIds,
      selectedFields,
      actualCampaigns
    );

    if (payload.length === 0) {
      addToast(
        formatMessage({ defaultMessage: "Không có dữ liệu để cập nhật" }),
        { appearance: "warning" }
      );
      return;
    }

    // Mở dialog và set progress
    setShowResultDialog(true);
    setTotalProgress(payload.length);
    setCurrentProgress(0);

    const failList = [];

    for (let i = 0; i < payload.length; i++) {
      const campaignInfo = payload[i];
      try {
        const { data } = await updateCampaign({
          variables: {
            campaign_info: campaignInfo,
            update_type: "info",
            updated_by: user?.id || "",
          },
        });

        if (!data?.adsUpdateCampaign?.success) {
          const campaignData = campaignsData[campaignInfo.id];
          const campaignName = campaignData?.name || `Campaign ${campaignInfo.ref_id}`;
          failList.push({
            id: campaignInfo.ref_id,
            name: campaignName,
            message: data?.adsUpdateCampaign?.message || "Cập nhật thất bại"
          });
        }
      } catch (error) {
        console.error("Error updating campaign:", error);
        const campaignData = campaignsData[campaignInfo.id];
        const campaignName = campaignData?.name || `Campaign ${campaignInfo.ref_id}`;
        failList.push({
          id: campaignInfo.ref_id,
          name: campaignName,
          message: error.message || "Có lỗi xảy ra"
        });
      }

      // Update progress
      setCurrentProgress(i + 1);
    }

    // Set result data
    const successCount = payload.length - failList.length;
    setResultData({
      total: payload.length,
      total_success: successCount,
      total_error: failList.length,
      list_error: failList,
    });
  };

  // Handle close result dialog
  const handleCloseResultDialog = () => {
    setShowResultDialog(false);
    setResultData(null);
    setCurrentProgress(0);
    setTotalProgress(0);
    history.push(ADS_ROUTES.LIST);
  };

  // Build columns
  const columns = useMemo(() => {
    const cols = [
      {
        title: (
          <Checkbox
            size="checkbox-md"
            isSelected={isSelectAll}
            onChange={handleSelectAll}
          />
        ),
        key: "checkbox",
        width: 40,
        fixed: "left",
        render: (_, record) => {
          const isChecked = selectedCampaignIds.includes(record.id);
          return (
            <Checkbox
              size="checkbox-md"
              isSelected={isChecked}
              onChange={(e) => handleCampaignSelect(record.id, e.target.checked)}
            />
          );
        },
      },
      {
        title: formatMessage({ defaultMessage: "Tên chiến dịch" }),
        key: "name",
        width: 200,
        fixed: "left",
        render: (_, record) => {
          const formData = campaignsData[record.id]?.[BULK_EDIT_FIELDS.NAME] !== undefined
            ? { [BULK_EDIT_FIELDS.NAME]: campaignsData[record.id][BULK_EDIT_FIELDS.NAME] }
            : { [BULK_EDIT_FIELDS.NAME]: record.name || "" };
          const error = errors[record.id]?.[BULK_EDIT_FIELDS.NAME];
          return (
            <NameCell
              campaign={record}
              formData={formData}
              onChange={(key, value) => handleValueChange(record.id, BULK_EDIT_FIELDS.NAME, key, value)}
              error={error}
            />
          );
        },
      },
    ];

    if (selectedFields[BULK_EDIT_FIELDS.BUDGET]) {
      cols.push({
        title: formatMessage({ defaultMessage: "Ngân sách hằng ngày" }),
        key: BULK_EDIT_FIELDS.BUDGET,
        width: 200,
        render: (_, record) => {
          const formData = campaignsData[record.id]?.[BULK_EDIT_FIELDS.BUDGET] || getInitialFormData(BULK_EDIT_FIELDS.BUDGET, record);
          const error = errors[record.id]?.[BULK_EDIT_FIELDS.BUDGET];
          return (
            <BudgetCell
              campaign={record}
              formData={formData}
              onChange={(key, value) => handleValueChange(record.id, BULK_EDIT_FIELDS.BUDGET, key, value)}
              onValidate={(errorMessage) => handleFieldValidation(record.id, BULK_EDIT_FIELDS.BUDGET, errorMessage)}
              error={error}
            />
          );
        },
      });
    }

    if (selectedFields[BULK_EDIT_FIELDS.TARGET_ROI]) {
      cols.push({
        title: formatMessage({ defaultMessage: "ROI mục tiêu" }),
        key: BULK_EDIT_FIELDS.TARGET_ROI,
        width: 200,
        render: (_, record) => {
          const formData = campaignsData[record.id]?.[BULK_EDIT_FIELDS.TARGET_ROI] || getInitialFormData(BULK_EDIT_FIELDS.TARGET_ROI, record);
          const error = errors[record.id]?.[BULK_EDIT_FIELDS.TARGET_ROI];
          return (
            <ROICell
              campaign={record}
              formData={formData}
              onChange={(key, value) => handleValueChange(record.id, BULK_EDIT_FIELDS.TARGET_ROI, key, value)}
              onValidate={(errorMessage) => handleFieldValidation(record.id, BULK_EDIT_FIELDS.TARGET_ROI, errorMessage)}
              error={error}
            />
          );
        },
      });
    }

    if (selectedFields[BULK_EDIT_FIELDS.PROMOTION_DATE]) {
      cols.push({
        title: formatMessage({ defaultMessage: "Ngày khuyến mãi" }),
        key: BULK_EDIT_FIELDS.PROMOTION_DATE,
        width: 450,
        render: (_, record) => {
          const formData = campaignsData[record.id]?.[BULK_EDIT_FIELDS.PROMOTION_DATE] || getInitialFormData(BULK_EDIT_FIELDS.PROMOTION_DATE, record);
          const error = errors[record.id]?.[BULK_EDIT_FIELDS.PROMOTION_DATE];
          return (
            <PromotionDateCell
              campaign={record}
              formData={formData}
              onChange={(key, value) => handleValueChange(record.id, BULK_EDIT_FIELDS.PROMOTION_DATE, key, value)}
              error={error}
              campaignsData={campaignsData}
              campaignId={record.id}
            />
          );
        },
      });
    }

    if (selectedFields[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET]) {
      cols.push({
        title: formatMessage({ defaultMessage: "Tự động tăng ngân sách" }),
        key: BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET,
        width: 450,
        render: (_, record) => {
          const formData = campaignsData[record.id]?.[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET] || getInitialFormData(BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET, record);
          const error = errors[record.id]?.[BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET];
          return (
            <AutoIncreaseBudgetCell
              campaign={record}
              formData={formData}
              onChange={(key, value) => handleValueChange(record.id, BULK_EDIT_FIELDS.AUTO_INCREASE_BUDGET, key, value)}
              error={error}
              campaignsData={campaignsData}
              campaignId={record.id}
            />
          );
        },
      });
    }

    // Thêm cột "Thao tác" với icon xóa
    cols.push({
      title: formatMessage({ defaultMessage: "Thao tác" }),
      key: "action",
      width: 80,
      render: (_, record) => (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
          <DeleteIcon
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteCampaign(record.id);
            }}
          />
        </div>
      ),
    });

    return cols;
  }, [selectedFields, campaignsData, errors, selectedCampaignIds, isSelectAll, handleSelectAll, handleValueChange, handleDeleteCampaign, handleFieldValidation, formatMessage]);

  const isLoading = loadingCampaigns || isUpdating;

  const isProcessing = currentProgress < totalProgress && totalProgress > 0;

  const titleCrumb = formatMessage({ defaultMessage: "Chỉnh sửa hàng loạt" });

  useLayoutEffect(() => {
    setBreadcrumbs([
      {
        title: titleCrumb,
      },
    ])
  }, []);
  return (
    <>
      <Helmet
        titleTemplate={titleCrumb + " - UpS"}
        defaultTitle={titleCrumb + " - UpS"}
      >
        <meta name="description" content={titleCrumb + " - UpS"} />
      </Helmet>
      <Card>
        <CardBody>

          {/* Field Selector */}
          <FieldSelector
            selectedFields={selectedFields}
            onToggle={handleFieldToggle}
            selectedFieldsCount={selectedFieldsCount}
          />

          {/* Search Bar */}
          <div className="mb-4">
            <div className="input-group">
              <div className="input-group-prepend">
                <span className="input-group-text">
                  <i className="flaticon2-search-1"></i>
                </span>
              </div>
              <input
                type="text"
                className="form-control"
                placeholder={formatMessage({ defaultMessage: "Tìm kiếm theo tên chiến dịch" })}
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
          </div>

          {/* Bulk Action Button */}
          <div className="mb-4 d-flex align-items-center justify-content-between">
            <div>
              {selectedCampaignIds.length > 0 && (
                <span className="text-muted">
                  {formatMessage(
                    { defaultMessage: "Đã chọn {count} chiến dịch" },
                    { count: selectedCampaignIds.length }
                  )}
                </span>
              )}
            </div>
            <button
              type="button"
              className="btn btn-primary"
              disabled={selectedCampaignIds.length === 0}
              onClick={() => {
                if (selectedCampaignIds.length === 0) {
                  addToast(
                    formatMessage({ defaultMessage: "Vui lòng chọn ít nhất một chiến dịch" }),
                    { appearance: "warning" }
                  );
                  return;
                }
                setShowBulkActionModal(true);
              }}
            >
              {formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
            </button>
          </div>

          {/* Table */}
          <div style={{ maxHeight: "600px", overflowY: "auto" }}>
            <Table
              className="upbase-table"
              columns={columns}
              data={filteredCampaigns}
              emptyText={
                <div className="d-flex flex-column align-items-center justify-content-center my-10">
                  <span className="mt-4">
                    {formatMessage({ defaultMessage: "Không có dữ liệu" })}
                  </span>
                </div>
              }
              tableLayout="auto"
              sticky={{ offsetHeader: 0 }}
              scroll={{ x: "max-content" }}
            />
          </div>

          {/* Footer Actions */}
          <div className="mt-4 d-flex justify-content-end" style={{ gap: "12px" }}>
            <button
              type="button"
              className="btn btn-light btn-elevate"
              onClick={() => {
                history.push(ADS_ROUTES.LIST);
              }}
              disabled={isLoading}
            >
              {formatMessage({ defaultMessage: "Hủy" })}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-elevate"
              onClick={handleSubmit}
              disabled={isLoading || actualCampaigns.length === 0 || loadingCampaigns}
            >
              {formatMessage({ defaultMessage: "Cập nhật" })}
            </button>
          </div>

          {/* Result Dialog */}
          <BulkEditResultDialog
            title={formatMessage({ defaultMessage: "Kết quả đồng bộ" })}
            show={showResultDialog}
            onHide={() => setShowResultDialog(false)}
            resultData={resultData}
            onClose={handleCloseResultDialog}
            isProcessing={isProcessing}
            currentProgress={currentProgress}
            totalProgress={totalProgress}
          />


          {/* Bulk Action Modal */}
          <BulkActionModal
            show={showBulkActionModal}
            onHide={() => setShowBulkActionModal(false)}
            selectedCampaignIds={selectedCampaignIds}
            onApply={(errors) => {
              if (errors && Object.keys(errors).length > 0) {
                setErrors((prev) => {
                  const newErrors = { ...prev };
                  Object.keys(errors).forEach((campaignIdStr) => {
                    const campaignId = Number(campaignIdStr);
                    const campaignErrors = errors[campaignIdStr];
                    const existingErrors = newErrors[campaignId] || {};
                    const updatedErrors = { ...existingErrors };

                    Object.keys(campaignErrors).forEach((field) => {
                      const error = campaignErrors[field];
                      if (error) {
                        updatedErrors[field] = error;
                      } else if (error === null) {
                        delete updatedErrors[field];
                      }
                    });

                    if (Object.keys(updatedErrors).length > 0) {
                      newErrors[campaignId] = updatedErrors;
                    } else {
                      delete newErrors[campaignId];
                    }
                  });
                  return newErrors;
                });
              }

              addToast(
                formatMessage({ defaultMessage: "Đã áp dụng thao tác hàng loạt" }),
                { appearance: "success" }
              );
            }}
            campaignsData={campaignsData}
            setCampaignsData={setCampaignsData}
            selectedFields={selectedFields}
            onFieldToggle={handleFieldToggle}
            actualCampaigns={actualCampaigns}
          />
        </CardBody>
      </Card>
    </>
  );
};

export default BulkEdit;

