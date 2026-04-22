import { Field } from "formik";
import React from "react";
import { useIntl } from "react-intl";
import {
  COLLECTION_FORM_SCRIPT,
  useCollectionFormScript,
} from "./CollectionFormScript";
import { useSlugAutoGenerate } from "../hooks/useCollectionForm";
import styles from "../styles/CollectionFormPage.module.css";
import {
  Card,
  CardBody,
  InputVertical,
  TextArea,
} from "../../../../../../_metronic/_partials/controls";

const GeneralInfoSection = ({ isEditMode = false }) => {
  const { formatMessage } = useIntl();
  const scripts = useCollectionFormScript();
  const { handleSlugChange } = useSlugAutoGenerate(isEditMode);

  const nameScript = scripts[COLLECTION_FORM_SCRIPT.name];
  const slugScript = scripts[COLLECTION_FORM_SCRIPT.slug];
  const descriptionScript = scripts[COLLECTION_FORM_SCRIPT.description];

  return (
    <Card>
      <CardBody>
        <p className={styles.cardTitle}>
          {formatMessage({ defaultMessage: "Thông tin chung" })}
        </p>

        <div className="row">
          <div className="col-6">
            <Field
              name={COLLECTION_FORM_SCRIPT.name}
              component={InputVertical}
              label={nameScript.label}
              placeholder={nameScript.placeholder}
              customFeedbackLabel=" "
              required
            />
          </div>
          <div className="col-6">
            <Field
              name={COLLECTION_FORM_SCRIPT.slug}
              component={({ field, form, ...rest }) => (
                <InputVertical
                  {...rest}
                  field={{
                    ...field,
                    value: field.value ?? "",
                    onChange: (e) => handleSlugChange(e.target.value),
                  }}
                  form={form}
                  label={slugScript.label}
                  placeholder={slugScript.placeholder}
                  customFeedbackLabel=" "
                />
              )}
            />
          </div>
        </div>

        {/* Mô tả */}
        <div className="row mt-4">
          <div className="col-12">
            <Field
              name={COLLECTION_FORM_SCRIPT.description}
              component={TextArea}
              label={descriptionScript.label}
              placeholder={descriptionScript.placeholder}
              customFeedbackLabel=" "
              cols={["col-12", "col-12"]}
              rows={4}
            />
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

export default GeneralInfoSection;
