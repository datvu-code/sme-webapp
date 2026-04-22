import { Field, useFormikContext } from "formik";
import React from "react";
import Select from "react-select";
import styles from "../styles/EditCampaignPage.module.css";
import EditableSection from "./EditableSection";
import {
  EDIT_CAMPAIGN_SCRIPT,
  useEditCampaignScript,
} from "./EditCampaignScript";
import { useIntl } from "react-intl";

const roiMultiplierOptions = [
  { value: 70, label: "10%" },
  { value: 80, label: "20%" },
  { value: 90, label: "30%" },
];

const DEFAULT_ROI_MULTIPLIER = 80;

const PromotionDayROITarget = () => {
  const { values, setFieldValue } = useFormikContext();
  const { formatMessage } = useIntl();

  const script = useEditCampaignScript();

  const roas_bid_script =
    script[EDIT_CAMPAIGN_SCRIPT.promotion_day_roi_reduction];

  return (
    <EditableSection>
      {({ editMode }) => {
        return (
          <div style={{ maxWidth: 400 }}>
            <label className={styles.scheduleTitle}>
              {roas_bid_script.label}
            </label>

            {editMode && (
              <>
                <p className="text-muted">
                  {formatMessage({
                    defaultMessage: "Giảm ROI mục tiêu",
                  })}
                </p>
                <Field
                  name={roas_bid_script.name}
                  component={Select}
                  options={roiMultiplierOptions}
                  value={roiMultiplierOptions.find(
                    (opt) =>
                      opt.value ===
                      (values[roas_bid_script.name] || DEFAULT_ROI_MULTIPLIER)
                  )}
                  onChange={(selected) =>
                    setFieldValue(
                      roas_bid_script.name,
                      selected?.value || DEFAULT_ROI_MULTIPLIER
                    )
                  }
                  isClearable={false}
                  isSearchable={false}
                />
              </>
            )}
          </div>
        );
      }}
    </EditableSection>
  );
};

export { PromotionDayROITarget };
