import React, { useEffect, useMemo, useState } from 'react'
import SettingTable from './SettingTable'
import { Formik } from 'formik'
import { SettingShippingProvider, useSettingShippingContext } from '../SettingShippingContext'
import { useIntl } from 'react-intl'
import { useToasts } from 'react-toast-notifications'
import { SettingShippingScriptProvider, useSettingShippingScript } from '../SettingShippingScript'
import { Helmet } from 'react-helmet'
import { getInitialShippingValues, makeFieldName, transformData } from '../setting-shipping-helper'
import { useMutation } from '@apollo/client'
import mutate_coSaveSettingShippingFee from '../../../../../graphql/mutate_coSaveSettingShippingFee'
import { CONFIG_SHIPPING_SCRIPT } from '../setting-shipping-script'
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper'

const FooterAction = ({ loading, onSave, hasChanges }) => {
    const { formatMessage } = useIntl();

    return (
        <div>
            <div
                className="form-group"
                style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}
            >
                <AuthorizationWrapper keys={["shipping_config_fee_action"]}>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                        onClick={() => {
                            if (hasChanges) {
                                onSave();
                            }
                        }}
                    >
                        {formatMessage({ defaultMessage: 'Cập nhật' })}
                    </button>
                </AuthorizationWrapper>
            </div>
        </div>
    )
}

// Trong component InnerSettingShippingFee
const InnerSettingShippingFee = ({ onSave, loading }) => {
    const { settingShippingSchema, updateSchemaWithNewRows, listConfig, dataStore, op_connector_channels } = useSettingShippingContext();
    const { addToast } = useToasts();
    const { formatMessage } = useIntl();
    const [newRows, setNewRows] = useState([])
    const { scripts } = useSettingShippingScript();

    // Cập nhật schema mỗi khi newRows thay đổi
    useEffect(() => {
        updateSchemaWithNewRows(newRows || []);
    }, [newRows, updateSchemaWithNewRows]);

    // Tạo initialValues từ listConfig và dataStore
    const initialValues = useMemo(() => {
        return getInitialShippingValues(listConfig, dataStore, op_connector_channels, scripts);
    }, [listConfig, dataStore, op_connector_channels, scripts]);

    // Tính toán số lượng gian hàng có sẵn để chọn
    const availableStoresCount = useMemo(() => {
        // Lấy tất cả store đang active
        const allActiveStores = dataStore?.sc_stores?.filter(store => store?.status == 1) || [];

        // Lấy tất cả store IDs đã được sử dụng
        const usedStoreIds = new Set();

        // Thêm store IDs từ listConfig
        listConfig?.forEach(config => {
            const storeIds = config?.list_store_id || [];
            storeIds.forEach(storeId => {
                if (typeof storeId === 'number') {
                    usedStoreIds.add(storeId);
                } else if (typeof storeId === 'object' && storeId?.id) {
                    usedStoreIds.add(storeId.id);
                } else if (typeof storeId === 'object' && storeId?.value) {
                    usedStoreIds.add(storeId.value);
                }
            });
        });

        // Thêm store IDs từ newRows (form values)
        newRows?.forEach(row => {
            const storeFieldName = makeFieldName(row.id, scripts?.[CONFIG_SHIPPING_SCRIPT.list_store_id]?.name);
            const formStoreValues = initialValues?.[storeFieldName] || [];
            formStoreValues.forEach(store => {
                if (store?.value) {
                    usedStoreIds.add(store.value);
                }
            });
        });

        // Số lượng store còn lại có thể chọn
        return allActiveStores.filter(store => !usedStoreIds.has(store.id)).length;
    }, [listConfig, newRows, dataStore, initialValues, scripts]);

    const handleAddNewRow = () => {
        setNewRows(prev => [...prev, {
            id: `new_${Date.now()}`,
            isNew: true
        }])
    }

    const handleRemoveNewRow = (id) => {
        setNewRows(prev => prev.filter(row => row.id !== id))
    }

    // Hàm kiểm tra thay đổi
    const checkHasChanges = (currentValues) => {
        // Nếu có newRows thì luôn có thay đổi
        if (newRows.length > 0) {
            return true;
        }

        // Kiểm tra giá trị __changed__ từ formik
        if (currentValues?.__changed__) {
            return true;
        }

        // Kiểm tra từng field trong form values so với initialValues
        for (const key in currentValues) {
            if (key === '__changed__') continue;

            const currentValue = currentValues[key];
            const initialValue = initialValues[key];

            // So sánh mảng
            if (Array.isArray(currentValue) && Array.isArray(initialValue)) {
                if (currentValue.length !== initialValue.length) return true;

                for (let i = 0; i < currentValue.length; i++) {
                    const currentItem = currentValue[i];
                    const initialItem = initialValue[i];

                    if (typeof currentItem === 'object' && typeof initialItem === 'object') {
                        if (JSON.stringify(currentItem) !== JSON.stringify(initialItem)) {
                            return true;
                        }
                    } else if (currentItem !== initialItem) {
                        return true;
                    }
                }
            }
            // So sánh giá trị thông thường
            else if (currentValue !== initialValue) {
                return true;
            }
        }

        return false;
    };

    return (
        <Formik
            initialValues={initialValues}
            enableReinitialize={true}
            validationSchema={settingShippingSchema}
        >
            {({ values, validateForm, setFieldValue, resetForm, setErrors, setTouched }) => {
                // Kiểm tra thay đổi với values hiện tại
                const hasChanges = checkHasChanges(values);

                const handleSubmitForm = async () => {
                    // Chặn submit nếu không có thay đổi
                    if (!hasChanges) return;

                    const error = await validateForm();

                    if (error && Object.keys(error).length > 0) {
                        setErrors(error);
                        setTouched(Object.fromEntries(Object.keys(error).map((k) => [k, true])));
                        addToast(
                            formatMessage({
                                defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin được khoanh đỏ',
                            }),
                            { appearance: 'error' }
                        );
                        return;
                    }
                    setFieldValue('__changed__', false);

                    if (onSave) {
                        onSave(values, resetForm, () => {
                            // Reset newRows về rỗng sau khi save thành công
                            setNewRows([]);
                        });
                    }
                }

                return (
                    <>
                        <SettingTable
                            newRows={newRows}
                            onRemoveNewRow={handleRemoveNewRow}
                            tableLoading={loading}
                            onAddNewRow={handleAddNewRow}
                        />
                        {/* Chỉ hiển thị nút "Thêm gian hàng" khi còn gian hàng có sẵn */}
                        {availableStoresCount > 0 && (
                            <div className="tw-mx-3">
                                <AuthorizationWrapper keys={["shipping_config_fee_action"]}>
                                    <span role='button' style={{ cursor: 'pointer', color: '#ff5629' }} onClick={handleAddNewRow}>
                                        {formatMessage({ defaultMessage: 'Thêm gian hàng' })}
                                    </span>
                                </AuthorizationWrapper>
                            </div>
                        )}
                        <FooterAction
                            loading={loading}
                            onSave={handleSubmitForm}
                            hasChanges={hasChanges} // Đây là giá trị boolean, không phải hàm
                        />
                    </>
                );
            }}
        </Formik>
    )
}

const EnhancedSettingShippingFee = () => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const { refetchFee } = useSettingShippingContext();
    const [resetKey, setResetKey] = useState(0); // Key để force remount component
    const [tableLoading, setTableLoading] = useState(false); // State mới cho loading của bảng

    const [mutation, { loading: mutationLoading }] = useMutation(mutate_coSaveSettingShippingFee, {
        onCompleted: (data) => {
            if (data?.coSaveSettingShippingFee?.success == 1) {
                addToast(
                    formatMessage({ defaultMessage: 'Cập nhật cấu hình phí vận chuyển thành công' }),
                    { appearance: 'success' }
                );
                // Bắt đầu refetch và hiển thị loading
                setTableLoading(true);
                refetchFee().finally(() => {
                    setTableLoading(false);
                });
            } else {
                addToast(
                    formatMessage({ defaultMessage: 'Cập nhật cấu hình phí vận chuyển thất bại' }),
                    { appearance: 'error' }
                );
            }
        },
        onError: (e) => {
            console.error(e?.message);
            addToast(
                formatMessage({ defaultMessage: 'Cập nhật cấu hình phí vận chuyển thất bại' }),
                { appearance: 'error' }
            );
        }
    });

    const onSave = async (values, resetForm, successCallback) => {
        try {
            const transformedValues = transformData(values);
            const result = await mutation({
                variables: { list_setting_shipping_fee: transformedValues }
            });

            // Kiểm tra kết quả và gọi callback nếu thành công
            if (result?.data?.coSaveSettingShippingFee?.success == 1) {
                successCallback && successCallback();
                // Force remount để reset tất cả state
                setResetKey(prev => prev + 1);
            }
        } catch (error) {
            console.error('Save error:', error);
            setTableLoading(false); // Đảm bảo tắt loading nếu có lỗi
        }
    }

    return (
        <InnerSettingShippingFee
            key={resetKey}
            onSave={onSave}
            loading={mutationLoading || tableLoading} // Truyền cả mutation loading và table loading
        />
    )
}

const SettingShippingFee = () => {
    const { formatMessage } = useIntl();

    return (
        <SettingShippingScriptProvider>
            <SettingShippingProvider>
                <Helmet
                    titleTemplate={formatMessage({ defaultMessage: "Cấu hình vận chuyển" }) + " - UpS"}
                    defaultTitle={formatMessage({ defaultMessage: "Cấu hình vận chuyển" }) + " - UpS"}
                >
                    <meta name="description" content={formatMessage({ defaultMessage: "Cấu hình vận chuyển" }) + " - UpS"} />
                </Helmet>
                <EnhancedSettingShippingFee />
            </SettingShippingProvider>
        </SettingShippingScriptProvider>
    )
}

export default SettingShippingFee