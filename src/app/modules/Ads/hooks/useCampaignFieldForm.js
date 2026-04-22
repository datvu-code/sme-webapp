import { useState, useEffect } from "react";
import { getInitialFormData } from "../PageList/utils/formInitializers";
import { BULK_EDIT_FIELDS } from "../constants";


export const useCampaignFieldForm = (show, campaign, field) => {
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (show && campaign) {
      const initialData = getInitialFormData(field, campaign);
      setFormData(initialData);
    }
  }, [show, campaign, field]);

  const handleChange = (key, value) => {
    if (key === "adjustUnit" && (field === BULK_EDIT_FIELDS.BUDGET || field === BULK_EDIT_FIELDS.TARGET_ROI)) {
      setFormData((prev) => ({ ...prev, [key]: value, adjustValue: "" }));
    } else {
      setFormData((prev) => ({ ...prev, [key]: value }));
    }
  };

  return {
    formData,
    setFormData,
    handleChange,
  };
};

