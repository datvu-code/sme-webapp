import { Field, useFormikContext } from "formik";
import React from "react";
import { useIntl } from "react-intl";
import DatePicker from "rsuite/DatePicker";
import {
  Card,
  CardBody,
  Checkbox,
} from "../../../../../_metronic/_partials/controls";
import { disabledPastDate, isValidDate } from "../../utils/dateUtils";
import styles from "../styles/EditCampaignPage.module.css";
import {
  EDIT_CAMPAIGN_SCRIPT,
  useEditCampaignScript,
} from "./EditCampaignScript";
import clsx from "clsx";

const dateFormat = "dd/MM/yyyy HH:mm:ss";

const ScheduleField = () => {
  const { formatMessage } = useIntl();
  const {
    values,
    setFieldValue,
    setFieldTouched,
    errors,
    touched,
  } = useFormikContext();

  const scripts = useEditCampaignScript();
  const timezone_script = scripts[EDIT_CAMPAIGN_SCRIPT.schedule_timezone];
  const set_end_time_script =
    scripts[EDIT_CAMPAIGN_SCRIPT.schedule_set_end_time];
  const start_time_script = scripts[EDIT_CAMPAIGN_SCRIPT.schedule_start_time];
  const end_time_script = scripts[EDIT_CAMPAIGN_SCRIPT.schedule_end_time];

  return (
    <Card>
      <CardBody>
        <p className={styles.cardTitle}>
          {formatMessage({ defaultMessage: "Lịch trình" })}
        </p>

        <Field
          name={start_time_script.name}
          format={dateFormat}
          component={DatePicker}
          value={values[start_time_script.name]}
          disabled={timezone_script.disable}
          placeholder={start_time_script.placeholder}
          className="custome__style__input__date w-100 text-dark mb-1"
          onChange={(value) => {
            const validValue = isValidDate(value) ? value : null;
            setFieldValue(start_time_script.name, validValue);
            setFieldTouched(start_time_script.name, true, false);
          }}
          onBlur={() => setFieldTouched(start_time_script.name, true, false)}
          onClean={() => setFieldValue(start_time_script.name, null)}
        />

        <p className={styles.subText}>
          {formatMessage({
            defaultMessage:
              "Chạy chiến dịch liên tục sau thời gian bắt đầu theo lịch trình",
          })}
        </p>

        <div className="mt-4 mb-2 d-flex align-items-center">
          <Field
            name={set_end_time_script.name}
            component={Checkbox}
            inputProps={{
              "aria-label": "checkbox",
            }}
            size="checkbox-md"
            onChange={(e) => {
              setFieldValue(set_end_time_script.name, !!e.target.checked);
            }}
            isSelected={values[set_end_time_script.name]}
          />
          <label
            htmlFor={set_end_time_script.name}
            style={{ height: "fit-content", marginBottom: 0 }}
          >
            {set_end_time_script.label}
          </label>
        </div>

        {values[set_end_time_script.name] && (
          <p>
            <Field
              name={end_time_script.name}
              format={dateFormat}
              component={DatePicker}
              value={values[end_time_script.name]}
              disabledDate={disabledPastDate}
              placeholder={end_time_script.placeholder}
              className={clsx("custome__style__input__date w-100 text-dark mb-2", {
                "rs-picker-error": errors[end_time_script.name] && touched[end_time_script.name],
              })}
           
              onChange={(value) => {
                // Only set value if it's a valid Date, otherwise set to null
                const validValue = isValidDate(value) ? value : null;
                setFieldValue(end_time_script.name, validValue);
                setFieldTouched(end_time_script.name, true, false);
              }}
              onBlur={() => setFieldTouched(end_time_script.name, true, false)}
              onClean={() => setFieldValue(end_time_script.name, null)}
            />
            {errors[end_time_script.name] && touched[end_time_script.name] && (
              <span className="text-danger" style={{ fontSize: 12 }}>
                {errors[end_time_script.name]}
              </span>
            )}
          </p>
        )}
      </CardBody>
    </Card>
  );
};

export { ScheduleField };
