import React from "react";
import { useFormikContext } from "formik";
import { useIntl } from "react-intl";
import { Card, CardBody } from "../../../../../../_metronic/_partials/controls";
import { COLLECTION_FORM_SCRIPT, useCollectionFormScript } from "./CollectionFormScript";
import styles from "../styles/CollectionFormPage.module.css";

const DisplaySection = () => {
  const { formatMessage } = useIntl();
  const { values, setFieldValue } = useFormikContext();
  const scripts = useCollectionFormScript();
  const isPrivateScript = scripts[COLLECTION_FORM_SCRIPT.isPrivate];
  const isPublic = !values[COLLECTION_FORM_SCRIPT.isPrivate];

  return (
    <Card>
      <CardBody>
        <p className={styles.cardTitle}>
          {formatMessage({ defaultMessage: "Hiển thị" })}
        </p>

        <div className="d-flex align-items-center">
          <span className="switch" style={{ transform: "scale(0.75)", transformOrigin: "right" }}>
            <label style={{ marginBottom: 0 }}>
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) =>
                  setFieldValue(COLLECTION_FORM_SCRIPT.isPrivate, !e.target.checked)
                }
              />
              <span></span>
            </label>
          </span>
          <label
            className="ml-3 mb-0"
            style={{ cursor: "pointer" }}
            onClick={() =>
              setFieldValue(COLLECTION_FORM_SCRIPT.isPrivate, !values[COLLECTION_FORM_SCRIPT.isPrivate])
            }
          >
            {isPrivateScript.label || formatMessage({ defaultMessage: "Hiển thị công khai" })}
          </label>
        </div>

        <p className={styles.subText} style={{ marginTop: 8 }}>
          {formatMessage({
            defaultMessage:
              "Khi bật, danh mục sẽ hiển thị công khai trên website.",
          })}
        </p>
      </CardBody>
    </Card>
  );
};

export default DisplaySection;

