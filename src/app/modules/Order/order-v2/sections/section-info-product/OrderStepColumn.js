import React from 'react'
import { OverlayTrigger, Tooltip } from 'react-bootstrap'
import { key_quantity } from '../../scripts'
import { useIntl } from 'react-intl';
import CheckCircleOutlineTwoToneIcon from '@material-ui/icons/CheckCircleOutlineTwoTone';
import WarningTwoToneIcon from "@material-ui/icons/WarningTwoTone";
import { useFormikContext } from 'formik';
const [STEP_ALLOCATED, STEP_EXPORT_WAREHOUSE, STEP_NONE] = [1, 2, 8];

const OrderStepColumn = (record) => {
    const { formatMessage } = useIntl()
    const { values } = useFormikContext()
    const { record: recordData } = record
    const variant = recordData?.variant
    const isSc = !!recordData?.is_sc
    const isRef = !!recordData?.is_ref
    // Nếu là quà tặng hàng hoá sàn thì coi là hàng hoá sàn bình thường (giống logic trong init.js)
    let _is_gift = variant?.is_gift
    if (_is_gift && isSc) {
        _is_gift = false
    }
    const _id = isRef ? variant?.ref_id : variant?.id
    const orderItemId = recordData?.id

    const hasSmeVariantId = isSc || isRef 
        ? !!recordData?._sme_variant_linked?.id
        : !!variant?.id

    const getOrderSteps = (recordData) => {
        if (!recordData) return [];
        const stepOrder = Number(recordData?.warehouse_step);
        // Case none
        if (stepOrder == STEP_NONE) {
            return []
        }

        // Step 1
        if (stepOrder == STEP_ALLOCATED) {
            if (recordData?.warehouse_error_code === "E000") {
                return [{
                    id: 1,
                    name: formatMessage({ defaultMessage: 'Tạm giữ' }),
                    isError: false,
                    mssError: null
                }];
            } else {
                return [{
                    id: 1,
                    name: formatMessage({ defaultMessage: 'Tạm giữ' }),
                    isError: true,
                    mssError: recordData?.warehouse_error_message
                }];
            }
        }

        // Step 2
        if (stepOrder == STEP_EXPORT_WAREHOUSE) {
            if (recordData?.warehouse_error_code === "E000") {
                return [
                    { id: 1, name: formatMessage({ defaultMessage: 'Tạm giữ' }), isError: false, mssError: null },
                    { id: 2, name: formatMessage({ defaultMessage: 'Xuất kho' }), isError: false, mssError: null },
                ];
            } else {
                return [
                    { id: 1, name: formatMessage({ defaultMessage: 'Tạm giữ' }), isError: false, mssError: null },
                    { id: 2, name: formatMessage({ defaultMessage: 'Xuất kho' }), isError: true, mssError: recordData?.warehouse_error_message },
                ];
            }
        }

        if (!!stepOrder && stepOrder != STEP_EXPORT_WAREHOUSE && stepOrder != STEP_ALLOCATED) {
            return [
                { id: 1, name: formatMessage({ defaultMessage: 'Tạm giữ' }), isError: false, mssError: null },
                { id: 2, name: formatMessage({ defaultMessage: 'Xuất kho' }), isError: false, mssError: null },
            ];
        }
        return [];
    }
    const orderSteps = getOrderSteps(recordData)
    return (
        <div className='p-3' style={{ verticalAlign: "top" }}>
            {hasSmeVariantId ? (
                <div className="d-flex flex-column align-items-center">
                    <ul className='order-step-wrapper'>
                        {orderSteps?.map(_order => {
                            const isActivePoint = _order?.id == 2 || (_order?.id == 1 && _order?.isError)
                            return (
                                <li className={`order-step ${isActivePoint ? 'active' : ''}`} key={`order-step-${_order?.id}`}>
                                    <div className='order-step-block d-flex flex-column gap-4'>
                                        <div className="d-flex align-items-center">
                                            <span className='order-step-title' style={{ fontSize: '13px' }}>{`${_order?.name}: ${_order?.isError ? 0 : values[key_quantity(_is_gift, _id, orderItemId)] || 0}`}</span>
                                            {_order?.isError ?
                                                <OverlayTrigger
                                                    overlay={
                                                        <Tooltip>
                                                            <span>{_order?.mssError}</span>
                                                        </Tooltip>
                                                    }
                                                >
                                                    <WarningTwoToneIcon
                                                        className="ml-2"
                                                        style={{ color: "#ff5629" }}
                                                    />
                                                </OverlayTrigger> :
                                                <CheckCircleOutlineTwoToneIcon
                                                    className="ml-2"
                                                    style={{ color: "#00e676" }}
                                                />}
                                        </div>
                                    </div>
                                </li>
                            )
                        })}
                    </ul>
                </div>
            ) : null}
        </div>
    )
}

export default OrderStepColumn