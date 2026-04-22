import { useField, useFormikContext } from "formik";
import React from "react";
import styles from "../styles/EditCampaignPage.module.css";
import { EDIT_CAMPAIGN_SCRIPT, useEditCampaignScript } from "./EditCampaignScript";
import { OBJECTIVE_TYPE_OPTION } from "../../constants";

const PromoteTypeField = () => {
  const [field] = useField(EDIT_CAMPAIGN_SCRIPT.objective_type);
  const { setFieldValue } = useFormikContext();
  const scripts = useEditCampaignScript();
  const objective_type_script = scripts[EDIT_CAMPAIGN_SCRIPT.objective_type];
  const selected = field.value || OBJECTIVE_TYPE_OPTION[0].value;

  return (
    <div className={styles.promoteTypeContainer}>
      {OBJECTIVE_TYPE_OPTION.map(({ value, title, desc }) => {
        const isActive = selected === value;

        return (
          <label
            key={value}
            className={`${styles.promoteCard} ${isActive ? styles.active : ""}`}
            style={{ opacity: objective_type_script.disable ? 0.8 : 1 }}
          >
            <input
              type="radio"
              name={field.name}
              value={value}
              disabled={objective_type_script.disable}
              checked={isActive}
              onChange={() => setFieldValue(field.name, value)}
              onBlur={field.onBlur}
              className={styles.radioInput}
            />
            <span className={styles.radioVisual} />
            <div className={styles.cardText}>
              <div className={styles.cardTitle}>{title}</div>
              <div className={styles.cardDesc}>{desc}</div>
            </div>
          </label>
        );
      })}
    </div>
  );
};

export { PromoteTypeField };
