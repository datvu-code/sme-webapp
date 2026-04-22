import React, { memo, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { useMutation } from '@apollo/client';
import { Card, CardBody } from '../../../../../../_metronic/_partials/controls';
import { formatNumberToCurrency } from '../../../../../../utils';
import dayjs from 'dayjs';
import { useToasts } from 'react-toast-notifications';
import AuthorizationWrapper from '../../../../../../components/AuthorizationWrapper';
import mutate_coCreateLogisticOrder from '../../../../../../graphql/mutate_coCreateLogisticOrder';
import { SOURCE } from '../../../source';
import { ExpandIcon, InfoIcon } from '../../Icon';
import { useFormikContext } from 'formik';
import { ORDER_V2_KEYS } from '../../scripts';
import { getLogisticStatusName } from '../../helpers';
import mutate_coHandlePackageAfterPrepare from '../../../../../../graphql/mutate_coHandlePackageAfterPrepare';
import { PACK_STATUS } from './constant';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import LoadingDialog from '../../../../ProductsStore/product-edit/LoadingDialog';

const TransportInfoDisplay = () => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const [isExpanded, setIsExpanded] = useState(false);
    const { values } = useFormikContext();

    const currentLogistic = values?.current_logistic;

    const {
        [ORDER_V2_KEYS.shipping_type]: shippingType,
        [ORDER_V2_KEYS.p_delivery_method]: pDeliveryMethodObj,
        [ORDER_V2_KEYS.tracking_number]: trackingNumber,
        [ORDER_V2_KEYS.shipping_rule_check]: shippingRuleCheckObj,
        [ORDER_V2_KEYS.package_length_step2]: packageLength,
        [ORDER_V2_KEYS.package_width_step2]: packageWidth,
        [ORDER_V2_KEYS.package_height_step2]: packageHeight,
        [ORDER_V2_KEYS.package_weight_step2]: packageWeight,
        [ORDER_V2_KEYS.logistics_status]: logisticsStatus,
        [ORDER_V2_KEYS.logisticProviderLogs]: logisticProviderLogs,
        source,
        package_id,
        pack_status: packStatus,
        created_at: createdAt,
    } = values || {};

    const {
        shipping_service: shippingService,
        shipping_service_adds: shippingServiceAdds,
        shipping_carrier: shippingCarrier,
    } = currentLogistic || {};
    const shippingStatusText = getLogisticStatusName(logisticsStatus) || '--';
    const shipping_fee = (values[ORDER_V2_KEYS.shipping_type] == 2 ? values[ORDER_V2_KEYS.logistic_shipping_fee] : values[ORDER_V2_KEYS.self_shipping_fee]);
    const pDeliveryMethod = pDeliveryMethodObj?.value;
    const shippingRuleCheck = shippingRuleCheckObj?.value;

    const insuranceFeeValue = useMemo(() => {
        if (shippingServiceAdds && shippingServiceAdds.length > 0) {
            const insurance = shippingServiceAdds.find(sa =>
                sa?.service === 'INSURANCE_FEE'
            );
            if (insurance) {
                return insurance.price || 0;
            }
        }
        return 0;
    }, [shippingServiceAdds]);

    const shippingTypeLabel = useMemo(() => {
        if (shippingType === 1) {
            return formatMessage({ defaultMessage: 'Tự giao hàng' });
        } else if (shippingType === 2) {
            return formatMessage({ defaultMessage: 'Giao hàng bởi đơn vị vận chuyển' });
        }
        return '--';
    }, [shippingType, formatMessage]);

    const deliveryMethodLabel = useMemo(() => {
        if (pDeliveryMethod === 1) {
            return formatMessage({ defaultMessage: 'ĐVVC đến lấy' });
        } else if (pDeliveryMethod === 2) {
            return formatMessage({ defaultMessage: 'Mang ra bưu cục' });
        }
        return '--';
    }, [pDeliveryMethod, formatMessage]);

    const dimensions = useMemo(() => {
        if (packageLength && packageWidth && packageHeight) {
            return `${packageLength}x${packageWidth}x${packageHeight}cm`;
        }
        return '--';
    }, [packageLength, packageWidth, packageHeight]);

    const weight = useMemo(() => {
        if (packageWeight) {
            return `${packageWeight}kg`;
        }
        return '--';
    }, [packageWeight]);

    const createdDate = useMemo(() => {
        if (logisticProviderLogs) {
            return dayjs(logisticProviderLogs?.created_at).format('DD/MM/YYYY');
        }
        return '--';
    }, [createdAt]);

    const codAmount = useMemo(() => {
        return formatNumberToCurrency(values[ORDER_V2_KEYS.cod] || 0);
    }, [values[ORDER_V2_KEYS.cod]]);

    const shippingFee = useMemo(() => {
        if (shipping_fee) {
            return formatNumberToCurrency(shipping_fee);
        }
        return '0';
    }, [shipping_fee]);

    const insuranceFeeValueFormatted = useMemo(() => {
        const fee = insuranceFeeValue;
        if (fee) {
            return formatNumberToCurrency(fee);
        }
        return '0';
    }, [insuranceFeeValue]);

    const serviceName = useMemo(() => {
        if (shippingService) {
            return shippingService;
        }
        return formatMessage({ defaultMessage: '--' });
    }, [shippingService, formatMessage]);

    const inspectionRegulation = useMemo(() => {
        if (shippingRuleCheck) {
            if (typeof shippingRuleCheck === 'object') {
                return shippingRuleCheck.label || shippingRuleCheck.value || '--';
            }
            return shippingRuleCheck;
        }
        return '--';
    }, [shippingRuleCheck]);

    const canHandlePackage = useMemo(() => {
        const isPlatform = source == SOURCE.PLATFORM;
        const isPackingOrPacked = packStatus == PACK_STATUS.PACKING || packStatus == PACK_STATUS.PACKED;
        return isPlatform && isPackingOrPacked;
    }, [source, packStatus]);

    // Check conditions for "Đẩy đơn sang ĐVVC" action
    const activeActionCreateLogisticOrder = useMemo(() => {
        const isManual = source === SOURCE.MANUAL;
        const isWeb = source === SOURCE.WEB;
        const tracking = trackingNumber || '--';

        return (isWeb || isManual) && // Đơn từ web hoặc đơn thủ công
            (packStatus === "packed" || packStatus === "packing") && // Trạng thái: packed hoặc packing
            (tracking === "--" || !trackingNumber); // Chưa có mã vận đơn
    }, [source, packStatus, trackingNumber]);

    const [onCreateLogisticOrder, { loading: loadingCreateLogisticOrder }] = useMutation(mutate_coCreateLogisticOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ['findOrderDetail'],
        onCompleted: (data) => {
            if (data?.coCreateLogisticOrder?.success) {
                addToast(data?.coCreateLogisticOrder?.message || formatMessage({ defaultMessage: "Đẩy đơn qua ĐVVC thành công" }), { appearance: "success" });
            } else {
                addToast(data?.coCreateLogisticOrder?.message || formatMessage({ defaultMessage: "Đẩy đơn qua ĐVVC thất bại" }), { appearance: "error" });
            }
        },
        onError: (e) => {
            addToast(formatMessage({ defaultMessage: "Đẩy đơn qua ĐVVC thất bại." }), { appearance: "error" });
        }
    });

    const [onHandlePackageAfterPrepare, { loading: loadingHandlePackageAfterPrepare }] = useMutation(mutate_coHandlePackageAfterPrepare, {
        onCompleted: (data) => {
            if (data?.coHandlePackageAfterPrepare?.success) {
                addToast(formatMessage({ defaultMessage: "Tải lại vận đơn thành công" }), { appearance: "success" });
            } else {
                addToast(data?.coHandlePackageAfterPrepare?.message || formatMessage({ defaultMessage: "Tải lại vận đơn thất bại" }), { appearance: "error" });
            }
        },
        onError: () => {
            addToast(formatMessage({ defaultMessage: "Tải lại vận đơn thất bại." }), { appearance: "error" });
        }
    });

    return (
        <Card style={{ borderRadius: 8, backgroundColor: '#fff' }}>
            <CardBody style={{ padding: '20px' }}>
                <LoadingDialog show={loadingCreateLogisticOrder || loadingHandlePackageAfterPrepare} />
                <div className='d-flex align-items-center justify-content-between mb-4'>
                    <div className='d-flex align-items-center'>
                        <h5 className='mb-0' style={{ fontSize: '18px', fontWeight: 600, marginRight: '12px' }}>
                            {formatMessage({ defaultMessage: 'Đóng gói & Vận chuyển' })}
                        </h5>
                        {logisticsStatus && (
                            <button
                                className='btn'
                                style={{
                                    backgroundColor: '#3699ff',
                                    color: '#fff',
                                    fontSize: '12px',
                                    padding: '4px 12px',
                                    borderRadius: '4px',
                                    border: 'none',
                                    fontWeight: 500
                                }}
                            >
                                {shippingStatusText}
                            </button>
                        )}
                        <div className='d-flex align-items-center ml-3'>
                            {trackingNumber && (
                                <span style={{ fontSize: '14px', marginRight: '8px' }}>
                                    {formatMessage({ defaultMessage: 'MVĐ' })}: {trackingNumber}
                                </span>
                            )}
                            <span
                                style={{
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center'
                                }}
                                onClick={() => setIsExpanded(!isExpanded)}
                            >
                                <ExpandIcon style={{
                                    transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                                    transition: 'transform 0.2s ease'
                                }} />
                            </span>
                        </div>
                    </div>
                    <AuthorizationWrapper keys={['order_detail_create_logistic_order']}>
                        <div className='d-flex align-items-center' style={{ gap: '8px' }}>
                            {canHandlePackage && <OverlayTrigger
                                overlay={<Tooltip>{formatMessage({ defaultMessage: 'Vui lòng chỉ tải lại khi vận đơn in bị lỗi.' })}</Tooltip>}
                            >
                                <button
                                    className='btn btn-primary'
                                    disabled={!canHandlePackage || loadingHandlePackageAfterPrepare}
                                    onClick={() => onHandlePackageAfterPrepare({ variables: { package_id: package_id } })}
                                >
                                    <span>{formatMessage({ defaultMessage: "Tải lại vận đơn" })}</span>
                                </button>
                            </OverlayTrigger>}
                            <button
                                className='btn btn-primary'
                                disabled={!activeActionCreateLogisticOrder || loadingCreateLogisticOrder}
                                onClick={() => {
                                    onCreateLogisticOrder({
                                        variables: { package_id: package_id }
                                    });
                                }}
                            >
                                {formatMessage({ defaultMessage: "Đẩy đơn qua ĐVVC" })}
                            </button>
                        </div>
                    </AuthorizationWrapper>
                </div>

                <div className='d-flex justify-content-between' style={{ gap: '32px' }}>
                    <div className='d-flex flex-column' style={{ flex: 1, gap: '16px' }}>
                        {[
                            { label: formatMessage({ defaultMessage: 'Phương thức giao hàng' }), value: shippingTypeLabel },
                            { label: formatMessage({ defaultMessage: 'Đơn vị vận chuyển' }), value: shippingCarrier || '--' },
                            { label: formatMessage({ defaultMessage: 'Phương thức lấy hàng' }), value: deliveryMethodLabel },
                            { label: formatMessage({ defaultMessage: 'Dịch vụ khai giá' }), value: `${insuranceFeeValueFormatted}₫` },
                            { label: formatMessage({ defaultMessage: 'Quy định kiểm hàng' }), value: inspectionRegulation },
                            { label: formatMessage({ defaultMessage: 'Ngày tạo thành công' }), value: createdDate || '--' },
                        ]
                            .slice(0, isExpanded ? undefined : 2)
                            .map((item, index) => (
                                <div key={index} className='d-flex justify-content-between align-items-center'>
                                    <span style={{ fontSize: '14px', color: '#6c757d' }}>
                                        {item.label}:
                                    </span>
                                    <span style={{ fontSize: '14px', color: '#000' }}>
                                        {item.value}
                                    </span>
                                </div>
                            ))}
                    </div>

                    <div className='d-flex flex-column' style={{ flex: 1, gap: '16px' }}>
                        {[
                            { label: formatMessage({ defaultMessage: 'COD' }), value: `${codAmount}₫` },
                            { label: formatMessage({ defaultMessage: 'Phí vận chuyển' }), value: `${shippingFee}₫` },
                            { label: formatMessage({ defaultMessage: 'Kích thước' }), value: dimensions },
                            { label: formatMessage({ defaultMessage: 'Trọng lượng' }), value: weight },
                            { label: formatMessage({ defaultMessage: 'Trạng thái vận chuyển' }), value: shippingStatusText },
                        ]
                            .slice(0, isExpanded ? undefined : 2)
                            .map((item, index) => (
                                <div key={index} className='d-flex justify-content-between align-items-center'>
                                    <span style={{ fontSize: '14px', color: '#6c757d' }}>
                                        {item.label}:
                                    </span>
                                    <span style={{ fontSize: '14px', color: '#000' }}>
                                        {item.value}
                                    </span>
                                </div>
                            ))}
                    </div>
                </div>
            </CardBody>
        </Card>
    );
};

export default memo(TransportInfoDisplay);

