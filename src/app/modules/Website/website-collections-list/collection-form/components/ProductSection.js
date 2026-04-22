import { Field, useFormikContext } from "formik";
import React, { useState } from "react";
import { useIntl } from "react-intl";
import { COLLECTION_FORM_SCRIPT } from "./CollectionFormScript";
import styles from "../styles/CollectionFormPage.module.css";
import { Card, CardBody } from "../../../../../../_metronic/_partials/controls";

const ProductSection = () => {
  const { formatMessage } = useIntl();
  const { values, setFieldValue } = useFormikContext();
  const productIds = values[COLLECTION_FORM_SCRIPT.productIds] || [];

  const handleRemoveProduct = (productId) => {
    const newProductIds = productIds.filter(id => id !== productId);
    setFieldValue(COLLECTION_FORM_SCRIPT.productIds, newProductIds);
  };

  return (
    <Card>
      <CardBody>
        <p className={styles.cardTitle} style={{ marginBottom: 16 }}>
          {formatMessage({ defaultMessage: "Sản phẩm" })}
        </p>

        <div className="d-flex align-items-center justify-content-between mb-4">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              console.log('Open product picker');
            }}
          >
            {formatMessage({ defaultMessage: "Thêm sản phẩm" })}
          </button>
        </div>

        {productIds.length > 0 ? (
          <div>
            <p className={styles.subText} style={{ marginBottom: 12 }}>
              {formatMessage(
                { defaultMessage: "Đã chọn {count} sản phẩm" },
                { count: productIds.length }
              )}
            </p>
            {/* TODO: Display selected products list */}
            <div style={{ border: '1px solid #E4E6EF', borderRadius: 8, padding: 16 }}>
              {productIds.map((productId, index) => (
                <div key={productId} className="d-flex align-items-center justify-content-between mb-2" style={{ padding: '8px 0', borderBottom: index < productIds.length - 1 ? '1px solid #E4E6EF' : 'none' }}>
                  <span>Product ID: {productId}</span>
                  <button
                    type="button"
                    className="btn btn-sm btn-light"
                    onClick={() => handleRemoveProduct(productId)}
                  >
                    {formatMessage({ defaultMessage: "Xóa" })}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="d-flex flex-column align-items-center justify-content-center" style={{ padding: '40px 0', border: '1px dashed #E4E6EF', borderRadius: 8 }}>
            <span style={{ color: '#999', fontSize: 14 }}>
              {formatMessage({ defaultMessage: "Chưa có sản phẩm" })}
            </span>
            <span className={styles.subText} style={{ marginTop: 8 }}>
              {formatMessage({ defaultMessage: "Nhấn 'Thêm sản phẩm' để thêm sản phẩm vào collection" })}
            </span>
          </div>
        )}
      </CardBody>
    </Card>
  );
};

export default ProductSection;
