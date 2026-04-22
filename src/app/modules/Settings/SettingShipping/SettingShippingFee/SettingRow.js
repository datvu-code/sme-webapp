import React, { Fragment, memo, useMemo, useState } from 'react';
import { AssignmentOutlined } from '@material-ui/icons';
import { useIntl } from 'react-intl';
import { format_shipping_config_fee, makeFieldName } from '../setting-shipping-helper';
import mutate_coDeleteSettingShippingFee from '../../../../../graphql/mutate_coDeleteSettingShippingFee';
import { useMutation } from '@apollo/client';
import { useToasts } from 'react-toast-notifications';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { Field, useFormikContext } from 'formik';
import { useSettingShippingScript } from '../SettingShippingScript';
import { CONFIG_SHIPPING_SCRIPT } from '../setting-shipping-script';
import { InputVertical } from '../../../../../_metronic/_partials/controls';
import { ReSelectVertical } from '../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import makeAnimated from 'react-select/animated';
import EditVertical from '../../SettingPushInventory/EditVertical';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';

const SettingRow = memo(({ listConfig, op_connector_channels, dataStore, refetch, isNew = false, onRemove, allConfigs = [] }) => {
    const { formatMessage } = useIntl();
    const animatedComponents = makeAnimated();
    const { setFieldValue, values, errors, touched, submitCount } = useFormikContext();
    const [showAll, setShowAll] = useState(false);
    const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
    const [isEdit, setIsEdit] = useState(isNew);
    const { addToast } = useToasts();

    const { scripts } = useSettingShippingScript();

    const [script_shipping_config_fee, script_list_store_id] = useMemo(() => {
        return [scripts?.[CONFIG_SHIPPING_SCRIPT.shipping_config_fee], scripts?.[CONFIG_SHIPPING_SCRIPT.list_store_id]];
    }, [scripts]);

    const [deleteSettingShippingFee, { data }] = useMutation(mutate_coDeleteSettingShippingFee, {
        onCompleted: () => {
            setShowConfirmDeleteModal(false);
            if (data?.coDeleteSettingShippingFee?.success) {
                addToast(formatMessage({ defaultMessage: 'Xoá cấu hình phí vận chuyển thành công' }), { appearance: 'success' });
            } else {
                addToast(formatMessage({ defaultMessage: 'Xoá cấu hình phí vận chuyển thất bại' }), { appearance: 'error' });
            }
            refetch();
        },
        onError: (e) => {
            console.error(e);
            addToast(formatMessage({ defaultMessage: 'Xoá cấu hình phí vận chuyển thất bại' }), { appearance: 'error' });
        }
    });

    const handleDelete = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (isNew) {
            onRemove();
            return;
        }

        deleteSettingShippingFee({ variables: { id: listConfig?.id } });
        setShowConfirmDeleteModal(false);
    }

    // Map channel code -> logo
    const mapChannel = useMemo(() => {
        const m = {};
        op_connector_channels?.forEach((_) => {
            m[_?.code] = _?.logo_asset_url;
        });
        return m;
    }, [op_connector_channels]);

    // Map store id -> store object
    const mapStore = useMemo(() => {
        const m = {};
        dataStore?.forEach((_) => {
            m[_?.id] = _;
        });
        return m;
    }, [dataStore]);

    // Lấy danh sách store IDs đã được chọn ở các config khác (cả từ API và từ form)
    const usedStoreIds = useMemo(() => {
        const used = new Set();

        // Duyệt qua tất cả các config
        allConfigs?.forEach(config => {
            // Bỏ qua config hiện tại
            if (config?.id === listConfig?.id) return;

            // Lấy store IDs từ config có sẵn
            const storeIdsFromConfig = config?.list_store_id ?? [];
            storeIdsFromConfig.forEach(storeId => {
                if (typeof storeId === 'number') {
                    used.add(storeId);
                } else if (typeof storeId === 'object' && storeId?.id) {
                    used.add(storeId.id);
                } else if (typeof storeId === 'object' && storeId?.value) {
                    used.add(storeId.value);
                }
            });

            // Lấy store IDs từ form values (cho các row mới)
            if (config?.id && config.id.toString().startsWith('new_')) {
                const storeFieldName = makeFieldName(config.id, script_list_store_id?.name);
                const formStoreValues = values?.[storeFieldName] ?? [];
                formStoreValues.forEach(store => {
                    if (store?.value) {
                        used.add(store.value);
                    }
                });
            }
        });

        return used;
    }, [allConfigs, listConfig, values, script_list_store_id?.name]);

    // Tạo options stores với logo channel (đã lọc bỏ store đã dùng)
    const optionsStores = useMemo(() => {
        const storeOpts = dataStore
            ?.filter(store => store?.status == 1 && !usedStoreIds.has(store?.id))
            ?.map(store => {
                const channelLogo = mapChannel[store?.connector_channel_code];
                return {
                    label: store?.name,
                    value: store?.id,
                    logo: channelLogo,
                    connector_channel_code: store?.connector_channel_code
                };
            }) ?? [];

        return storeOpts;
    }, [dataStore, mapChannel, usedStoreIds]);

    // Lấy danh sách store từ list_store_id
    const stores = useMemo(() => {
        const list_store_ids = listConfig?.list_store_id ?? [];

        if (!list_store_ids?.length) {
            return dataStore
                ?.map((_store) => {
                    if (_store?.status == 1) {
                        const _channel = mapChannel[_store?.connector_channel_code];
                        return {
                            name_store: _store?.name,
                            id: _store?.id,
                            connector_channel_code: _store?.connector_channel_code,
                            logo_asset_url: _channel,
                        };
                    }
                    return null;
                })
                ?.filter((_) => _) ?? [];
        }

        const _stores = list_store_ids
            .map((s) => {
                if (!!s) {
                    if (typeof s === 'number') {
                        const _store = mapStore[s];
                        if (!_store) return null;
                        const _channel = mapChannel[_store?.connector_channel_code];
                        return {
                            name_store: _store?.name,
                            id: _store?.id,
                            connector_channel_code: _store?.connector_channel_code,
                            logo_asset_url: _channel,
                        };
                    } else if (typeof s === 'object') {
                        const _channel = mapChannel[s?.connector_channel_code];
                        return {
                            ...s,
                            logo_asset_url: _channel,
                        };
                    }
                }
                return null;
            })
            .filter(Boolean);

        return _stores;
    }, [listConfig, mapStore, mapChannel, dataStore]);

    // Render store list
    const store = useMemo(() => {
        if (!stores) return 'N/A';
        if (stores.length === 0) return 'N/A';

        if (stores.length === 1) {
            return stores.map((__store, idx) => (
                <div key={`store-${idx}`} className="mt-2 mb-2">
                    <img
                        src={__store?.logo_asset_url}
                        alt=""
                        style={{ width: 20, height: 20, marginRight: 8 }}
                    />
                    {__store?.name_store}
                </div>
            ));
        }

        if (!showAll) {
            return (
                <>
                    <div className="mt-2 mb-2">
                        <AssignmentOutlined /> {formatMessage({ defaultMessage: 'Nhiều gian hàng' })}
                    </div>
                    <span
                        className="cursor-pointer text-primary"
                        onClick={(e) => {
                            e.preventDefault();
                            setShowAll(true);
                        }}
                    >
                        {formatMessage({ defaultMessage: 'Xem thêm' })}
                    </span>
                </>
            );
        }

        return (
            <>
                {stores.map((__store, idx) => (
                    <div key={`store-${idx}`} className="mt-2 mb-2">
                        <img
                            src={__store?.logo_asset_url}
                            alt=""
                            style={{ width: 20, height: 20, marginRight: 8 }}
                        />
                        {__store?.name_store}
                    </div>
                ))}
                <span
                    className="cursor-pointer text-primary"
                    onClick={(e) => {
                        e.preventDefault();
                        setShowAll(false);
                    }}
                >
                    {formatMessage({ defaultMessage: 'Thu gọn' })}
                </span>
            </>
        );
    }, [showAll, stores, formatMessage]);

    const handleEdit = () => {
        setIsEdit(true);
    }

    const storeFieldName = makeFieldName(listConfig?.id, script_list_store_id?.name);
    const feeFieldName = makeFieldName(listConfig?.id, script_shipping_config_fee?.name);
    const hasStoreFieldError = !!(errors[storeFieldName] && (touched[storeFieldName] || submitCount > 0));
    const currentStoreValue = values?.[storeFieldName] ?? [];
    const currentFeeValue = (values?.[feeFieldName] ?? listConfig?.shipping_config_fee) ?? '';

    return (
        <Fragment>
            <tr>
                <td style={{ width: '40%' }}>
                    {isNew ? (
                        <Field
                            name={storeFieldName}
                            component={ReSelectVertical}
                            components={animatedComponents}
                            placeholder={script_list_store_id?.placeholder}
                            required={script_list_store_id?.required}
                            value={currentStoreValue}
                            isForUT02={true}
                            customFeedbackLabel={' '}
                            style={{ marginBottom: 0 }}
                            controlStyle={{ backgroundColor: '#fff', border: hasStoreFieldError ? '1px solid #ff5629' : '1px solid #e4e6ef' }}
                            isMulti={true}
                            options={optionsStores}
                            menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                            menuPosition="fixed"
                            onChanged={(selectedValues) => {
                                setFieldValue(storeFieldName, selectedValues);
                            }}
                            formatOptionLabel={(option) => {
                                return (
                                    <div className="d-flex align-items-center">
                                        {option.logo && (
                                            <img
                                                src={option.logo}
                                                alt=""
                                                style={{ width: 15, height: 15, marginRight: 8 }}
                                            />
                                        )}
                                        <span>{option.label}</span>
                                    </div>
                                );
                            }}
                        />
                    ) : (
                        store
                    )}
                </td>
                <td style={{ width: '40%' }}>
                    {isNew ? (
                        // Giữ nguyên Input cho row mới
                        <Field
                            name={feeFieldName}
                            component={InputVertical}
                            placeholder={script_shipping_config_fee?.placeholder}
                            required={script_shipping_config_fee?.required}
                            customFeedbackLabel={' '}
                            style={{ backgroundColor: '#fff' }}
                            type="number"
                            addOnRight="đ"
                        />
                    ) : (
                        <div className='d-flex align-items-center'>
                            <span className='mr-2'>{format_shipping_config_fee(currentFeeValue)}</span>
                            <AuthorizationWrapper keys={["shipping_config_fee_action"]}>
                                <EditVertical
                                    type="shipping_fee"
                                    title={formatMessage({ defaultMessage: "Phí vận chuyển" })}
                                    field={feeFieldName}
                                    onConfirm={(value) => setFieldValue(feeFieldName, value)}
                                    typeInput="number"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#ff5629" className="bi bi-pencil-square" viewBox="0 0 16 16">
                                        <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"></path>
                                        <path fillRule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"></path>
                                    </svg>
                                </EditVertical>
                            </AuthorizationWrapper>
                        </div>
                    )}
                </td>
                <td style={{ width: '20%' }}>
                    {isNew ? (
                        <span
                            className="cursor-pointer"
                            style={{ color: '#ff5629' }}
                            onClick={() => {
                                handleDelete({ preventDefault: () => { }, stopPropagation: () => { } });
                            }}
                        >
                            {formatMessage({ defaultMessage: 'Xóa' })}
                        </span>
                    ) : (
                        <AuthorizationWrapper keys={["shipping_config_fee_action"]}>
                            <span
                                className="cursor-pointer"
                                style={{ color: '#ff5629' }}
                                onClick={() => {
                                    setShowConfirmDeleteModal(true);
                                }}
                            >
                                {formatMessage({ defaultMessage: 'Xóa' })}
                            </span>
                        </AuthorizationWrapper>
                    )}
                </td>
            </tr>
            {!isNew && showConfirmDeleteModal && (
                <ConfirmDeleteModal
                    handleSubmit={handleDelete}
                    show={showConfirmDeleteModal}
                    onHide={() => setShowConfirmDeleteModal(false)}
                />
            )}
        </Fragment>
    );
});

export default SettingRow;