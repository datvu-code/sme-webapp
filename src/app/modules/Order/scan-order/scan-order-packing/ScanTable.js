import React, { Fragment, memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Card, CardBody, CardHeader, CardHeaderToolbar } from '../../../../../_metronic/_partials/controls';
import OrderProductRow from '../OrderProductRow';
import { useIntl } from "react-intl";
import OrderProductRowCombo from '../OrderProductRowCombo';
import ModalCombo from '../../../Products/products-list/dialog/ModalCombo';
import Select from 'react-select';
import useScanDetection2 from '../../../../../hooks/useScanDetection2';
import mutate_coPrintShipmentPackage from '../../../../../graphql/mutate_coPrintShipmentPackage';
import { useMutation } from '@apollo/client';
import LoadingDialog from '../../../FrameImage/LoadingDialog';
import { useToasts } from 'react-toast-notifications';
import { useOnKeyPress } from '../../../../../hooks/useOnKeyPress';

const optionsSearchProduct = [
    {
        value: 'sku',
        label: 'SKU'
    },
    {
        value: 'gtin',
        label: 'GTIN'
    },
]

export const KEY_TYPE_PRODUCT = 'type_product';
const ScanTable = ({
    packageInfo, loading, isValidPackage, infoOrder,
    sumAmountOrder, sumAmountAddProduct, warehouse,
    typeProduct, setTypeProduct, isValidProduct,
    onScanProduct, inputRefProd
}) => {
    const { formatMessage } = useIntl()
    // const inputRefProd = useRef(null);
    const refSelectProd = useRef(null);
    const [focus, setFocus] = useState(0);
    const [dataCombo, setDataCombo] = useState(null);
    const { addToast } = useToasts();

    const ProductRow = useMemo(() => {
        if (isValidPackage) {
            return (
                infoOrder?.map((item, groupIndex) => (
                    item.length === 1 ? (
                        <OrderProductRow
                            key={`order-product-${groupIndex}`}
                            product={item[0].product}
                            isBorder={false}
                            warehouse={warehouse}
                            item={{ ...item[0] }}
                        />
                    ) : (
                        <OrderProductRowCombo
                            key={`order-product-combo-${groupIndex}`}
                            isBorder={false}
                            item={[...item]}
                            warehouse={warehouse}
                            setDataCombo={setDataCombo}
                        />
                    )
                )))
        }
    }, [infoOrder, isValidPackage])

    useEffect(() => {
        if (warehouse?.fulfillment_scan_pack_mode == 1 && isValidPackage && inputRefProd.current) {
            inputRefProd.current.focus()
        }
    }, [warehouse?.fulfillment_scan_pack_mode, isValidPackage, inputRefProd?.current])

    useEffect(() => {
        if (isValidProduct) {
            inputRefProd.current.value = ''
            // setSearchProduct('')
        }
    }, [isValidProduct]);

    const [printShipmentPackage, { loading: loadingWithShipOrder }] = useMutation(mutate_coPrintShipmentPackage);

    // useScanDetection2({
    //     onComplete: async (value) => {
    //         if (document?.activeElement != inputRefProd?.current) return;
    //         console.log("scan:", value, focus);
    //         if (focus == 'product') {
    //             onScanProduct(value)
    //             // setSearchProduct(value)
    //             // reloadProductSameValue()
    //             inputRefProd.current.value = ''
    //         }
    //     }
    // });

    // const reloadProductSameValue = () => {
    //     refetchLoadProd()
    //     setCheckReloadOrder(prev => {
    //         return prev + 1;
    //     })
    //     inputRefProd.current.value = ''
    // }

    const handlePrintShipmentPackage = useCallback(async () => {
        const { data } = await printShipmentPackage({
            variables: {
                list_package: [{ package_id: packageInfo?.id }],
                list_print_type: [1],
                need_check_shipping_carrier: 0
            }
        });

        if (data?.coPrintShipmentPackage?.data?.list_package_fail?.length == 0) {
            window.open(data?.coPrintShipmentPackage?.data?.doc_url, '_blank');
        } else {
            addToast(data?.coPrintShipmentPackage?.data?.list_package_fail?.[0]?.error_message || 'In vận đơn thất bại', { appearance: 'error' });
        }
    }, [packageInfo]);

    useOnKeyPress(handlePrintShipmentPackage, "F3");

    return (
        <Fragment>
            <LoadingDialog show={loadingWithShipOrder} />
            <Card>
                <CardHeader title={formatMessage({ defaultMessage: `Thông tin` })}>
                    <CardHeaderToolbar>
                    </CardHeaderToolbar>
                </CardHeader>
                <CardBody className='py-5"'>
                    <div className='row d-flex justify-content-between align-items-center mb-4'>
                        <div className='col-6'>
                            {warehouse?.fulfillment_scan_pack_mode == 1 && <div className='row'>
                                <div className='col-3 pr-0' style={{ zIndex: 2 }}>
                                    <Select
                                        ref={refSelectProd}
                                        options={optionsSearchProduct}
                                        className='w-100 custom-select-order'
                                        style={{ borderRadius: 0 }}
                                        value={optionsSearchProduct.find(_op => _op.value == typeProduct.value)}
                                        onKeyDown={e => {
                                            if (e.keyCode === 39 && !e.target.value) {
                                                inputRefProd.current.focus();
                                                return;
                                            }
                                        }}
                                        onChange={value => {
                                            inputRefProd.current.focus();
                                            setTypeProduct(value)
                                            localStorage.setItem(KEY_TYPE_PRODUCT, JSON.stringify(value))
                                        }}
                                        isDisabled={!isValidPackage}
                                        formatOptionLabel={(option, labelMeta) => {
                                            return <div>{option.label}</div>
                                        }}
                                    />
                                </div>
                                <div className="col-9 input-icon pl-0" style={{ height: 'fit-content' }} >
                                    <input
                                        ref={inputRefProd}
                                        disabled={!isValidPackage}
                                        type="text"
                                        className="form-control"
                                        placeholder={typeProduct.value == 'sku' ? formatMessage({ defaultMessage: "Quét hoặc nhập SKU hàng hóa" }) : formatMessage({ defaultMessage: "Quét hoặc nhập GTIN hàng hóa" })}
                                        style={{ height: 37, borderRadius: 0, paddingLeft: '50px', fontSize: '15px' }}
                                        onFocus={() => setFocus('product')}
                                        onKeyDown={e => {
                                            if (e.keyCode === 37 && !e.target.value) {
                                                refSelectProd.current.focus();
                                                return;
                                            }
                                            console.log("table -------- input:", e.target.value);
                                            if ((e.keyCode == 13) && e.target.value) {
                                                // if (e.target.value == searchPrdouct) {
                                                //     reloadProductSameValue()
                                                //     return
                                                // }
                                                // setSearchProduct(e.target.value)
                                                console.log("table input:", e.target.value);
                                                onScanProduct(e.target.value)
                                                inputRefProd.current.value = ''
                                            }
                                        }}
                                    />
                                    <span><i className="flaticon2-search-1 icon-md ml-6"></i></span>
                                </div>
                            </div>}
                        </div>
                        <div className='col-4 d-flex justify-content-end'>
                            <button
                                className='btn btn-primary'
                                disabled={!infoOrder?.length}
                                onClick={handlePrintShipmentPackage}>
                                {formatMessage({ defaultMessage: 'In vận đơn (F3)' })}
                            </button>
                        </div>
                    </div>
                    <div className='px-4 row d-flex justify-content-between'>
                        <table className="table product-list table-borderless product-list  table-vertical-center fixed mb-0">
                            <tbody>
                                <tr className="font-siz-lg" style={{ fontSize: '15px' }}>
                                    <td style={{ fontSize: '13px' }} width={'70%'}><b>{formatMessage({ defaultMessage: 'Kiện hàng' })}</b></td>
                                    <td style={{ fontSize: '13px' }} width={'30%'}>
                                        {isValidPackage && (
                                            <div className='d-flex' style={{ flexDirection: "column" }}>
                                                <span> {formatMessage({ defaultMessage: 'Mã đơn hàng:' })} {packageInfo?.order?.ref_id} </span>
                                                {!!packageInfo?.pack_no ?
                                                    <span className='text-primary'>
                                                        {` (Kiện ${packageInfo?.pack_no}: ${packageInfo?.system_package_number})`}
                                                    </span> : <span>{formatMessage({ defaultMessage: 'Mã kiện hàng: {packNumber}' }, { packNumber: packageInfo?.system_package_number })}</span>}
                                            </div>
                                        )}
                                    </td>
                                </tr>
                                <tr className="font-size-lg" style={{ fontSize: '15px' }}>
                                    <td style={{ fontSize: '13px' }} width={'70%'}><b>{formatMessage({ defaultMessage: 'Vận chuyển' })}</b></td>
                                    <td style={{ fontSize: '13px' }} width={'30%'}>
                                        {isValidPackage && <div className="d-flex flex-column mb-2">
                                            <p className='my-0'>{packageInfo?.shipping_carrier} - {formatMessage({ defaultMessage: 'Mã vận đơn' })}: {packageInfo?.tracking_number || '--'}</p>
                                        </div>}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <div className='px-4 row d-flex justify-content-between'>
                        <table className="table mb-0 table-borderless product-list  table-vertical-center fixed">
                            <tbody>
                                <tr className="font-size-lg" style={{ fontSize: '15px' }}>
                                    <td width="60%" className='text-left' style={{ borderTop: '0', borderRight: '0', fontSize: '13px' }}><b>{formatMessage({ defaultMessage: 'Sản phẩm' })}</b></td>
                                    <td width="10%" className='text-center' style={{ borderTop: '0', borderLeft: '0', fontSize: '13px' }}><b>{formatMessage({ defaultMessage: 'ĐVT' })}</b></td>
                                    <td width={warehouse?.fulfillment_scan_pack_mode == 1 ? "15%" : "30%"} className='text-center' style={{ borderTop: '0', fontSize: '13px' }}><b>{formatMessage({ defaultMessage: 'Số lượng đặt' })}</b></td>
                                    {warehouse?.fulfillment_scan_pack_mode == 1 && <td width="15%" className='text-center' style={{ borderTop: '0', fontSize: '13px' }}><b>{formatMessage({ defaultMessage: 'Đã nhặt hàng' })}</b></td>}
                                </tr>
                                {loading && <div className='text-center w-100 mt-4' style={{ position: 'absolute' }} >
                                    <span className="ml-3 spinner spinner-primary"></span>
                                </div>}
                                {ProductRow}
                            </tbody>
                        </table>
                        <table className="table table-borderless product-list table-vertical-center fixed">
                            <tbody>
                                <tr className="font-size-lg" style={{ fontSize: '15px' }}>
                                    <td width="70%" className='text-right' style={{ borderTop: '0' }} ><b>{formatMessage({ defaultMessage: 'Tổng số cần lấy' })}</b></td>
                                    <td width={warehouse?.fulfillment_scan_pack_mode == 1 ? "15%" : "30%"} className='text-center' style={{ borderTop: '0', fontSize: '36px' }}><b>{sumAmountOrder}</b></td>
                                    {warehouse?.fulfillment_scan_pack_mode == 1 && <td width="15%" className='text-center' style={{ borderTop: '0', fontSize: '36px', background: sumAmountOrder != sumAmountAddProduct ? '#FE5629' : '#00DB6D', color: '#fff' }}><b>{sumAmountAddProduct}</b></td>}
                                </tr>
                            </tbody>
                        </table>
                        <ModalCombo
                            dataCombo={dataCombo}
                            onHide={() => setDataCombo(null)}
                        />
                    </div>
                    <div style={{ background: "#F7F4D2", borderColor: "#F1C21B", borderWidth: "0.5px", borderLeftWidth: "3px", padding: "12px", borderStyle: "solid", width: "fit-content", display: "flex", alignItems: "center" }}>
                        <WarningIcon />
                        &nbsp;
                        <strong>{formatMessage({ defaultMessage: "Lưu ý:" })}</strong>
                        &nbsp;{formatMessage({ defaultMessage: "Setup tự động" })}
                        &nbsp;<strong>"{formatMessage({ defaultMessage: "Enter" })}"</strong>
                        &nbsp;{formatMessage({ defaultMessage: "cho máy scan để tối ưu thao tác" })}
                    </div>
                </CardBody>
            </Card>
        </Fragment>
    )
};

const WarningIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#FFB400" class="bi bi-exclamation-triangle-fill" viewBox="0 0 16 16">
    <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5m.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2" />
</svg>
export default memo(ScanTable);