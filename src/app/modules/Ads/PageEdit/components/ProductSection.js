import { useQuery } from "@apollo/client";
import { Field, useFormikContext } from "formik";
import React, { useEffect, useState } from "react";
import { useIntl } from "react-intl";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { Switch } from "../../../../../_metronic/_partials/controls/forms/Switch";
import styles from "../styles/EditCampaignPage.module.css";
import { EDIT_CAMPAIGN_SCRIPT } from "./EditCampaignScript";
import ModalSCAddVariants from "./ModalSCAddVariants";
import ModalStoreNotConnected from "./ModalStoreNotConnected";
import query_sc_store from "../../../../../graphql/query_sc_store";
import { DISABLE } from "../../schemas";

export const MAIN_IMAGE_TYPE = 4;
const ProductSection = () => {
    const { formatMessage } = useIntl();
    const { values, setFieldValue } = useFormikContext();
    const [showModal, setShowModal] = useState(false);
    const [showStoreNotConnectedModal, setShowStoreNotConnectedModal] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);
    const storeId = values[EDIT_CAMPAIGN_SCRIPT.store_id] || 0;
    const status = values[EDIT_CAMPAIGN_SCRIPT.status] || DISABLE;

    // Query để lấy thông tin store và kiểm tra status
    const { data: storeData } = useQuery(
        query_sc_store,
        {
            variables: {
                id: storeId || 0,
            },
            skip: !storeId,
            fetchPolicy: 'cache-and-network',
        }
    );

    const storeStatus = storeData?.sc_store?.status;
    const STATUS_CONNECTED = 1; // Đã kết nối

    const advertiseAllProducts = values[EDIT_CAMPAIGN_SCRIPT.advertise_all_products] || false;
    const selectedProducts = values[EDIT_CAMPAIGN_SCRIPT.selected_products] || [];

    useEffect(() => {
        if (selectedProducts.length > 0 && !isInitialized) {
            setIsInitialized(true);
        }
    }, [selectedProducts.length, isInitialized]);

    const getProductImage = (product) => {
        if (!product?.productAssets || product.productAssets.length === 0) {
            return null;
        }
        const mainImage = product.productAssets.find(asset => asset.type === MAIN_IMAGE_TYPE);
        if (mainImage) {
            return mainImage.sme_url;
        }
  
        const sortedAssets = [...product.productAssets].sort((a, b) => (a.position || 0) - (b.position || 0));
        return sortedAssets[0]?.sme_url || null;
    };

    const getProductDisplayName = (product) => {
        return product?.name || "";
    };

    const handleRemoveProduct = (productId) => {
        const updatedProducts = selectedProducts.filter(
            (p) => p.id !== productId
        );
        setFieldValue(EDIT_CAMPAIGN_SCRIPT.selected_products, updatedProducts);
    };

    const handleAddProduct = () => {
        if (storeId && storeData?.sc_store && storeStatus !== STATUS_CONNECTED) {
            setShowStoreNotConnectedModal(true);
        } else {
            setShowModal(true);
        }
    };

    const handleAddProducts = (products) => {
        const existingIds = new Set(selectedProducts.map(p => p.id));
        const newProducts = products.filter(p => !existingIds.has(p.id));
        const updatedProducts = [...selectedProducts, ...newProducts];
        setFieldValue(EDIT_CAMPAIGN_SCRIPT.selected_products, updatedProducts);
    };

    return (
        <Card>
            <CardBody>
                <p className={styles.cardTitle} style={{ marginBottom: 16 }}>
                    {formatMessage({ defaultMessage: "Sản phẩm" })}
                </p>

                <div className="d-flex align-items-center justify-content-between mb-4">
                    <div className="d-flex align-items-center gap-2">
                        <Field name={EDIT_CAMPAIGN_SCRIPT.advertise_all_products}>
                            {({ field, form, meta }) => {
                                return (
                                    <Switch
                                        field={field}
                                        form={form}
                                        meta={meta}
                                        checked={field.value || false}
                                        disabled
                                    />
                                );
                            }}
                        </Field>
                        <div className={styles.promotionDayLabel}>
                            {formatMessage({
                                defaultMessage: "Quảng cáo tất cả các sản phẩm trong TikTok Shop",
                            })}
                        </div>
                    </div>
                    <button
                        type="button"
                        className="btn btn-light btn-elevate"
                        style={{
                            color: 'black',
                            cursor: status === DISABLE ? "not-allowed" : "pointer",
                        }}
                        onClick={handleAddProduct}
                        disabled={status === DISABLE}
                    >
                        {formatMessage({ defaultMessage: "Thêm sản phẩm" })}
                    </button>

                </div>

                {selectedProducts.length > 0 && (
                    <div>
                        <p className={styles.subText} style={{
                            backgroundColor: "#f5f5f5",
                            display: "flex",
                            flexDirection: "column",
                            borderTopLeftRadius: "8px",
                            borderTopRightRadius: "8px",
                            padding: "16px",
                            color: "black"
                        }}>
                            {formatMessage(
                                { defaultMessage: "Danh sách sản phẩm (Đã chọn {count} sản phẩm)" },
                                { count: selectedProducts.length }
                            )}
                        </p>

                        <div
                            style={{
                                maxHeight: "400px",
                                overflowY: "auto",
                                border: "1px solid #f5f5f5",
                                borderBottomLeftRadius: "8px",
                                borderBottomRightRadius: "8px",
                                padding: "8px",
                            }}
                        >
                            {selectedProducts.map((product) => {
                                const imageUrl = getProductImage(product);
                                const displayName = getProductDisplayName(product);
                                const productId = product?.ref_id;

                                return (
                                    <div
                                        key={product.id}
                                        style={{
                                            display: "flex",
                                            alignItems: "flex-start",
                                            padding: "12px",
                                            marginBottom: "8px",
                                            backgroundColor: "#f8f9fa",
                                            borderRadius: "8px",
                                            gap: "12px",
                                        }}
                                    >
                                        {/* Product Image */}
                                        <div
                                            style={{
                                                width: "68px",
                                                height: "68px",
                                                minWidth: "68px",
                                                backgroundColor: "#F7F7FA",
                                                borderRadius: "8px",
                                                overflow: "hidden",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                            }}
                                        >
                                            {imageUrl ? (
                                                <img
                                                    src={imageUrl}
                                                    alt={displayName}
                                                    style={{
                                                        width: "100%",
                                                        height: "100%",
                                                        objectFit: "contain",
                                                    }}
                                                />
                                            ) : (
                                                <div
                                                    style={{
                                                        width: "100%",
                                                        height: "100%",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        color: "#999",
                                                        fontSize: "12px",
                                                    }}
                                                >
                                                    {formatMessage({ defaultMessage: "No Image" })}
                                                </div>
                                            )}
                                        </div>

                                        {/* Product Info */}
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <p
                                                style={{
                                                    margin: 0,
                                                    fontSize: "14px",
                                                    fontWeight: 500,
                                                    color: "#181C32",
                                                    marginBottom: "4px",
                                                    wordBreak: "break-word",
                                                }}
                                            >
                                                {displayName}
                                            </p>
                                            <p
                                                style={{
                                                    margin: 0,
                                                    fontSize: "12px",
                                                    color: "#7E8299",
                                                }}
                                            >
                                                ID: {productId}
                                            </p>
                                        </div>

                                        {/* Remove Button */}
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveProduct(product.id)}
                                            style={{
                                                background: "none",
                                                border: "none",
                                                cursor: status === DISABLE ? "not-allowed" : "pointer",
                                                padding: "4px",
                                                color: status === DISABLE ? "#B5B5C3" : "black",
                                                fontSize: "16px",
                                                lineHeight: 1,
                                                display: "flex",
                                                alignItems: "flex-start",
                                                justifyContent: "center",
                                                pointerEvents: status === DISABLE ? "auto" : "auto"
                                            }}
                                            onMouseEnter={(e) => {
                                                if (status !== DISABLE) {
                                                    e.target.style.color = "#F1416C";
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                if (status !== DISABLE) {
                                                    e.target.style.color = "black";
                                                }
                                            }}
                                            disabled={status === DISABLE}
                                        >
                                            ×
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {selectedProducts.length === 0 && !advertiseAllProducts && (
                    <div
                        style={{
                            padding: "24px",
                            textAlign: "center",
                            color: "#7E8299",
                            fontSize: "14px",
                        }}
                    >
                        {formatMessage({
                            defaultMessage: "Chưa có sản phẩm nào được chọn",
                        })}
                    </div>
                )}
            </CardBody>

            <ModalSCAddVariants
                show={showModal}
                onHide={() => setShowModal(false)}
                selectedProducts={selectedProducts}
                onAddProducts={handleAddProducts}
                storeId={storeId}
                limit={100}
            />

            <ModalStoreNotConnected
                show={showStoreNotConnectedModal}
                onHide={() => setShowStoreNotConnectedModal(false)}
            />
        </Card>
    );
};

export { ProductSection };

