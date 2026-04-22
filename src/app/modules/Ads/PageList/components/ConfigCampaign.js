import { useMutation, useQuery } from '@apollo/client';
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { Checkbox, LoadingDialog } from '../../../../../_metronic/_partials/controls';

import query_adsGetCampaignViewConfig from '../../../../../graphql/query_adsGetCampaignViewConfig';
import { CAMPAIGN_LIST_PRODUCT, CAMPAIGN_LIST_LIVE } from '../constant/campaign-script';
import { CAMPAIGN_TYPE } from '../constant/constant';

import {
    SortableContainer,
    SortableElement,
    SortableHandle,
} from 'react-sortable-hoc';
import { arrayMoveImmutable as arrayMove } from 'array-move';
import mutate_adsSaveCampaignViewConfig from '../../../../../graphql/mutate_adsSaveCampaignViewConfig';
import { useToasts } from 'react-toast-notifications';
import { MoveIcon } from '../../icons/MoveIcon';
import { SPECIAL_FIELDS } from '../constant/specialFields';

const ANIMATION_DURATION = 300;

const CAMPAIGN_FIELD_MAP = {
    [CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT]: CAMPAIGN_LIST_PRODUCT,
    [CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_LIVE]: CAMPAIGN_LIST_LIVE,
};

// Các trường đã có trong first column (không hiển thị trong config)
const FIRST_COLUMN_FIELDS = ['name', 'status'];

const DragHandle = SortableHandle(() => (
    <div style={{ cursor: 'grab' }}>
        <MoveIcon />
    </div>
));

const SortableItem = SortableElement(({ item, onToggle }) => (
    <div
        className="cc-item d-flex align-items-center"
        style={{ gap: 8, paddingLeft: 16 }}
    >
        <Checkbox
            size="checkbox-md"
            isSelected={item.selected}
            disabled={item.disabled}
            onChange={() => onToggle(item.value)}
        />

        {!item.pinned && <DragHandle />}

        <span className="fs-14" style={{ fontWeight: 500 }}>
            {item.label}
        </span>
    </div>
));

const SortableList = SortableContainer(({ items, onToggle }) => (
    <div className="d-flex flex-column" style={{ gap: 16 }}>
        {items.map((item, index) => (
            <SortableItem
                key={item.value}
                index={index}
                item={item}
                onToggle={onToggle}
            />
        ))}
    </div>
));

const normalizeFields = (config, campaignType) => {
    const baseList = CAMPAIGN_FIELD_MAP[campaignType] || [];

    if (!config) {
        return baseList
            .filter(item => !FIRST_COLUMN_FIELDS.includes(item.value))
            .map(item => ({
                ...item,
                selected: false,
                disabled: false,
                pinned: false,
            }));
    }

    const {
        pinned_fields = [],
        required_fields = [],
        system_default_fields = [],
        selected_fields = [],
    } = config;

    // Lọc bỏ các trường đã có trong first column
    const filterOutFirstColumnFields = (fields) =>
        fields.filter(field => !FIRST_COLUMN_FIELDS.includes(field));

    const filteredPinnedFields = filterOutFirstColumnFields(pinned_fields);
    const filteredRequiredFields = filterOutFirstColumnFields(required_fields);
    const filteredSystemDefaultFields = filterOutFirstColumnFields(system_default_fields);
    const filteredSelectedFields = filterOutFirstColumnFields(selected_fields);

    // Tạo thứ tự hiển thị
    let displayOrder = [];

    if (filteredSelectedFields.length > 0) {
        // Nếu có selected_fields, ưu tiên thứ tự từ selected_fields
        // Các trường pinned và required vẫn được check nhưng theo thứ tự từ selected_fields
        displayOrder = [...filteredSelectedFields];
    } else {
        // Nếu không có selected_fields, dùng thứ tự mặc định
        displayOrder = [
            ...filteredPinnedFields,
            ...filteredRequiredFields.filter(field => !filteredPinnedFields.includes(field)),
            ...filteredSystemDefaultFields.filter(field =>
                !filteredPinnedFields.includes(field) && !filteredRequiredFields.includes(field)
            ),
        ];
    }

    // Tạo map để lưu thứ tự
    const orderMap = new Map();
    displayOrder.forEach((field, index) => {
        orderMap.set(field, index);
    });

    // Lọc các field đặc biệt để đảm bảo chỉ có field tổng hợp
    const fieldsToShow = baseList
        .filter(item => !FIRST_COLUMN_FIELDS.includes(item.value))
        .filter(item => {
            // Bỏ qua các field con của field đặc biệt
            if (SPECIAL_FIELDS[item.value]?.combineFrom) {
                return true; // Giữ lại field tổng hợp
            }
            // Kiểm tra xem field này có phải là con của field đặc biệt nào không
            for (const [config] of Object.entries(SPECIAL_FIELDS)) {
                if (config.combineFrom && config.combineFrom.includes(item.value)) {
                    return false; // Bỏ đi field con
                }
            }
            return true;
        });

    return fieldsToShow
        .map(item => ({
            ...item,
            selected: filteredSelectedFields.length > 0
                ? filteredSelectedFields.includes(item.value)
                : (filteredSystemDefaultFields.includes(item.value) ||
                    filteredRequiredFields.includes(item.value)),
            disabled: filteredRequiredFields.includes(item.value),
            pinned: filteredPinnedFields.includes(item.value),
            orderIndex: orderMap.has(item.value) ? orderMap.get(item.value) : 9999,
        }))
        .sort((a, b) => a.orderIndex - b.orderIndex);
};

const ConfigCampaign = ({ campaign_type, show, onHide, onConfigUpdated }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();

    const [visible, setVisible] = useState(show);
    const [fieldsState, setFieldsState] = useState([]);
    const [isSorting, setIsSorting] = useState(false);
    const [isSelectAll, setIsSelectAll] = useState(false);
    const [isRefetching, setIsRefetching] = useState(false);

    const { data, loading, refetch } = useQuery(query_adsGetCampaignViewConfig, {
        variables: { campaign_type },
        fetchPolicy: 'cache-and-network',
        notifyOnNetworkStatusChange: true,
    });

    const [saveConfigCampaign, { loading: loadingSaveConfigCampaign }] = useMutation(mutate_adsSaveCampaignViewConfig, {
        awaitRefetchQueries: true,
        refetchQueries: [
            {
                query: query_adsGetCampaignViewConfig,
                variables: { campaign_type },
            }
        ],
    });

    const isLoading = loading || loadingSaveConfigCampaign || isRefetching;

    useEffect(() => {
        if (show) {
            setVisible(true);
            // Refetch dữ liệu khi modal mở để đảm bảo có dữ liệu mới nhất
            refetch({ fetchPolicy: 'network-only' });
            return;
        }

        const timer = setTimeout(() => {
            setVisible(false);
        }, ANIMATION_DURATION);

        return () => clearTimeout(timer);
    }, [show, refetch]);

    const configData = data?.adsGetCampaignViewConfig?.data;
    const normalizedFields = useMemo(() =>
        normalizeFields(configData, campaign_type),
        [configData, campaign_type]
    );

    useEffect(() => {
        setFieldsState(normalizedFields);
    }, [normalizedFields]);

    useEffect(() => {
        const selectable = fieldsState.filter(i => !i.disabled);
        setIsSelectAll(selectable.length > 0 && selectable.every(i => i.selected));
    }, [fieldsState]);

    const toggleItem = value => {
        setFieldsState(prev =>
            prev.map(item =>
                item.value == value && !item.disabled
                    ? { ...item, selected: !item.selected }
                    : item
            )
        );
    };

    const toggleSelectAll = () => {
        setFieldsState(prev =>
            prev.map(item =>
                item.disabled
                    ? item
                    : { ...item, selected: !isSelectAll }
            )
        );
    };

    const onSortEnd = ({ oldIndex, newIndex }) => {
        setIsSorting(false);
        if (oldIndex != newIndex) {
            setFieldsState(prev => arrayMove(prev, oldIndex, newIndex));
        }
    };

    const handleSaveConfigCampaign = async () => {
        // Lấy các trường đã chọn THEO THỨ TỰ HIỆN TẠI
        const selectedFields = fieldsState
            .filter(i => i.selected)
            .map(i => i.value);

        const variables = {
            campaign_type,
            selected_fields: selectedFields,
        };

        try {
            const res = await saveConfigCampaign({ variables });

            if (res?.data?.adsSaveCampaignViewConfig?.success) {
                // Refetch để lấy dữ liệu mới nhất với network-only để đảm bảo lấy từ server
                setIsRefetching(true);
                try {
                    await refetch({
                        fetchPolicy: 'network-only'
                    });
                    // Đảm bảo fieldsState được cập nhật với dữ liệu mới
                    // normalizedFields sẽ tự động cập nhật qua useEffect khi configData thay đổi
                    // Gọi callback để thông báo cho CampaignTable
                    if (onConfigUpdated) {
                        onConfigUpdated();
                    }
                } finally {
                    setIsRefetching(false);
                }
                addToast(formatMessage({ defaultMessage: 'Cập nhật thành công' }), { appearance: 'success' });
                onHide();
            } else {
                addToast(formatMessage({ defaultMessage: 'Cập nhật thất bại' }), { appearance: 'error' });
            }
        } catch (error) {
            console.error('Save config error:', error);
            addToast(formatMessage({ defaultMessage: 'Cập nhật thất bại' }), { appearance: 'error' });
        }
    };

    if (!visible) return null;

    return (
        <Fragment>
            <LoadingDialog isLoading={isLoading} />

            <div
                className={`cc-overlay ${show ? 'open' : 'close'}`}
                onClick={onHide}
            />

            <div className={`cc-drawer ${show ? 'open' : 'close'}`}>
                <div className="cc-header d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center">
                        <Checkbox
                            size="checkbox-md"
                            isSelected={isSelectAll}
                            onChange={toggleSelectAll}
                        />
                        <h5 className="ml-2">
                            {formatMessage({ defaultMessage: 'Tất cả' })}
                        </h5>
                    </div>
                    <button className="cc-close" onClick={onHide}>
                        ×
                    </button>
                </div>

                <div
                    className={`cc-body ${isSorting ? 'sorting-active' : ''}`}
                    style={{
                        maxHeight: 'calc(100vh - 120px)',
                        overflowY: 'auto',
                        opacity: isLoading ? 0.5 : 1,
                    }}
                >
                    {loading && fieldsState.length == 0 && (
                        <div className="d-flex justify-content-center align-items-center h-100">
                            <span className="spinner spinner-primary" />
                        </div>
                    )}

                    {!loading && fieldsState.length === 0 && (
                        <div className="d-flex justify-content-center align-items-center h-100">
                            <span>{formatMessage({ defaultMessage: 'Không có dữ liệu' })}</span>
                        </div>
                    )}

                    {fieldsState.length > 0 && (
                        <SortableList
                            items={fieldsState}
                            onToggle={toggleItem}
                            onSortStart={() => setIsSorting(true)}
                            onSortEnd={onSortEnd}
                            useDragHandle
                            lockAxis="y"
                            helperClass="dragging-row"
                            hideSortableGhost
                            autoScroll
                            scrollSensitivity={60}
                            scrollSpeed={20}
                            getContainer={() =>
                                document.querySelector('.cc-body')
                            }
                        />
                    )}
                </div>

                <div className="cc-footer d-flex justify-content-end">
                    <button
                        className="btn btn-secondary mr-2"
                        onClick={onHide}
                        disabled={isLoading}
                    >
                        {formatMessage({ defaultMessage: 'Hủy bỏ' })}
                    </button>

                    <button
                        className="btn btn-primary"
                        onClick={handleSaveConfigCampaign}
                        disabled={isLoading}
                    >
                        {formatMessage({ defaultMessage: 'Áp dụng' })}
                    </button>
                </div>
            </div>
        </Fragment>
    );
};

export default ConfigCampaign;