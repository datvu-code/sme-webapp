import { Field } from "formik";
import React from "react";
import { useIntl } from "react-intl";
import { COLLECTION_FORM_SCRIPT, useCollectionFormScript } from "./CollectionFormScript";
import styles from "../styles/CollectionFormPage.module.css";
import {
  Card,
  CardBody,
  InputVertical,
  TextArea,
} from "../../../../../../_metronic/_partials/controls";

const SEOSection = () => {
  const { formatMessage } = useIntl();
  const scripts = useCollectionFormScript();

  const seoTitleScript = scripts[COLLECTION_FORM_SCRIPT.seoTitle];
  const seoDescriptionScript = scripts[COLLECTION_FORM_SCRIPT.seoDescription];

  return (
    <Card>
      <CardBody>
        <p className={styles.cardTitle}>
          {formatMessage({ defaultMessage: "Tối ưu công cụ tìm kiếm (SEO)" })}
        </p>

        <div className="row">
          <div className="col-12 mb-4">
            <Field
              name={COLLECTION_FORM_SCRIPT.seoTitle}
              component={InputVertical}
              label={formatMessage({ defaultMessage: "Tiêu đề trang" })}
              placeholder={seoTitleScript.placeholder}
              customFeedbackLabel=" "
            />
          </div>
        </div>

        <div className={`row mt-4 ${styles.seoDescriptionWrap}`}>
          <div className="col-12">
            <Field
              name={COLLECTION_FORM_SCRIPT.seoDescription}
              component={TextArea}
              label={formatMessage({ defaultMessage: "Mô tả Meta" })}
              placeholder={seoDescriptionScript.placeholder}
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

export default SEOSection;
