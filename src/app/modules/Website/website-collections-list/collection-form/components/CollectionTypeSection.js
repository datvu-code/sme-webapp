import { Field, useFormikContext } from "formik";
import React, { useEffect } from "react";
import { useIntl } from "react-intl";
import { COLLECTION_FORM_SCRIPT } from "./CollectionFormScript";
import styles from "../styles/CollectionFormPage.module.css";
import { Card, CardBody } from "../../../../../../_metronic/_partials/controls";

const CollectionTypeSection = () => {
  const { formatMessage } = useIntl();
  const { values, setFieldValue } = useFormikContext();
  const collectionType = values[COLLECTION_FORM_SCRIPT.collectionType];

  // Clear fields khi chuyển type
  useEffect(() => {
    if (collectionType === 'MANUAL') {
    } else if (collectionType === 'AUTOMATIC') {
      // Clear productIds
      setFieldValue(COLLECTION_FORM_SCRIPT.productIds, []);
    }
  }, [collectionType, setFieldValue]);

  return (
    <Card>
      <CardBody>
        <p className={styles.cardTitle}>
          {formatMessage({ defaultMessage: "Loại danh mục" })}
        </p>

        <div className="d-flex" style={{ gap: 16 }}>
          {/* Thủ công */}
          <div
            className="d-flex align-items-center"
            style={{
              border: `1px solid ${
                collectionType === "MANUAL" ? "#FF5629" : "#E4E6EF"
              }`,
              backgroundColor:
                collectionType === "MANUAL" ? "#EF59410D" : "#FFFFFF",
              borderRadius: 8,
              padding: "16px 20px",
              cursor: "pointer",
              transition: "border-color 0.15s ease, background-color 0.15s ease",
              flex: 1,
            }}
            onClick={() =>
              setFieldValue(COLLECTION_FORM_SCRIPT.collectionType, "MANUAL")
            }
          >
            <Field
              name={COLLECTION_FORM_SCRIPT.collectionType}
              type="radio"
              value="MANUAL"
              checked={collectionType === "MANUAL"}
              onChange={() =>
                setFieldValue(COLLECTION_FORM_SCRIPT.collectionType, "MANUAL")
              }
              style={{
                marginRight: 12,
                cursor: "pointer",
                accentColor: "#FF5629",
                width: 18,
                height: 18,
              }}
            />
            <div>
              <div style={{ fontWeight: 600, color: "#072835" }}>
                {formatMessage({ defaultMessage: "Thủ công" })}
              </div>
              <p
                className={styles.subText}
                style={{ marginTop: 4, marginBottom: 0 }}
              >
                {formatMessage({
                  defaultMessage: "Thêm sản phẩm thủ công",
                })}
              </p>
            </div>
          </div>

          {/* Tự động */}
          <div
            className="d-flex align-items-center"
            style={{
              border: `1px solid ${
                collectionType === "AUTOMATIC" ? "#FF5629" : "#E4E6EF"
              }`,
              backgroundColor:
                collectionType === "AUTOMATIC" ? "#EF59410D" : "#FFFFFF",
              borderRadius: 8,
              padding: "16px 20px",
              cursor: "pointer",
              transition: "border-color 0.15s ease, background-color 0.15s ease",
              flex: 1,
            }}
            onClick={() =>
              setFieldValue(COLLECTION_FORM_SCRIPT.collectionType, "AUTOMATIC")
            }
          >
            <Field
              name={COLLECTION_FORM_SCRIPT.collectionType}
              type="radio"
              value="AUTOMATIC"
              checked={collectionType === "AUTOMATIC"}
              onChange={() =>
                setFieldValue(
                  COLLECTION_FORM_SCRIPT.collectionType,
                  "AUTOMATIC"
                )
              }
              style={{
                marginRight: 12,
                cursor: "pointer",
                accentColor: "#FF5629",
                width: 18,
                height: 18,
              }}
            />
            <div>
              <div style={{ fontWeight: 600, color: "#072835" }}>
                {formatMessage({ defaultMessage: "Tự động" })}
              </div>
              <p
                className={styles.subText}
                style={{ marginTop: 4, marginBottom: 0 }}
              >
                {formatMessage({
                  defaultMessage:
                    "Tự động thêm dựa trên điều kiện",
                })}
              </p>
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

export default CollectionTypeSection;
