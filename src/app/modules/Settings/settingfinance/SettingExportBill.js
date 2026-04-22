import _ from 'lodash';
import React, { useMemo, useState } from 'react'
import { FormattedMessage } from 'react-intl';
import DatePicker from "rsuite/DatePicker";
import Select from "react-select";
import { useIntl } from 'react-intl';
import { TooltipWrapper } from '../../Finance/payment-reconciliation/common/TooltipWrapper'
import InfoConnectDialog from './InfoConnectDialog';
import dayjs from 'dayjs';
import { useHistory, useLocation } from "react-router-dom";
import mutate_configInvoiceSetting from '../../../../graphql/mutate_configInvoiceSetting'
import mutate_disconnectInvoicePartner from '../../../../graphql/mutate_disconnectInvoicePartner'
import { useMutation, useQuery } from '@apollo/client';
import { useToasts } from 'react-toast-notifications';
import { ConfirmDialog } from './confirmDialog'
import LoadingDialog from '../../ProductsStore/product-new/LoadingDialog';
import query_prvListProviderConnected from '../../../../graphql/query_prvListProviderConnected';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import { Checkbox } from '../../../../_metronic/_partials/controls';
import query_stores_channel from '../../../../graphql/query_stores_channel';
import { INVOICE_EXPORT_STATUS_OPTIONS } from './constant';
import Card from "@/ui/common/Card"
import { Button, ReSelectStandalone } from '@/ui/common';
import { SwitchStandalone } from '@/ui/common/Switch';

const SettingExportBill = ({ loadingInvoiceSetting, dataInvoiceSetting }) => {
    const PARTNERNAME = 'hoadon30s'
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const history = useHistory();

    const [variables, setVariables] = useState({
        order_status: null,
        statusTimeCreateBill: 'created_at',
        isAuto: true,
        fromTime: null,
        providerConnectedId: null,
        auto_export_time: null,
        is_verified: true,
        stores: [],
        is_export_realtime: 0
    })

    useMemo(() => {        
        setVariables({
            providerConnectedId: dataInvoiceSetting?.provider_connected_id,
            order_status: dataInvoiceSetting?.order_status,
            statusTimeCreateBill: dataInvoiceSetting?.date_type,
            isAuto: !!dataInvoiceSetting?.is_auto,
            fromTime: dataInvoiceSetting?.from_date ? new Date(dayjs(dataInvoiceSetting?.from_date).format('YYYY-MM-DD')) : null,
            is_verified: !!dataInvoiceSetting?.is_verified,
            auto_export_time: dataInvoiceSetting?.auto_export_time,
            stores: dataInvoiceSetting?.auto_apply_store_ids,
            is_export_realtime: dataInvoiceSetting?.is_export_realtime || 0
        })
    }, [dataInvoiceSetting])

    const [openDialog, setOpenDialog] = useState(false)
    const [confirmDialog, setConfirmDialog] = useState(false)

    const STATUS_TIME_ORDER = [
        {
            value: 'created_at',
            label: <FormattedMessage defaultMessage='Thời gian xuất hoá đơn lên hệ thống đối tác' />,
        },
        {
            value: 'shipped_at',
            label: <FormattedMessage defaultMessage='Thời gian bàn giao đơn vị vận chuyển' />,
        },
    ];

    const TIME_PIVOT_OPTIONS = [
        {
            value: 'default',
            label: <FormattedMessage defaultMessage="Xuất ngay sau khi đủ điều kiện" />,
        },
        {
            value: 'custom',
            label: <FormattedMessage defaultMessage='Xuất theo khung giờ ' />,
        }
    ]

    const TIME_OPTIONS = [
        {
            value: '03:00:00',
            label: <FormattedMessage defaultMessage="03:00" />,
        },
        {
            value: '06:00:00',
            label: <FormattedMessage defaultMessage="06:00" />,
        },
        {
            value: '12:00:00',
            label: <FormattedMessage defaultMessage="12:00" />,
        },
        {
            value: '18:00:00',
            label: <FormattedMessage defaultMessage="18:00" />,
        },
        {
            value: '23:00:00',
            label: <FormattedMessage defaultMessage="23:00" />,
        },
    ]

    const disabledPastDate = (date) => {
        return dayjs(date).isBefore(dayjs().startOf('day'), 'day');
    };

    const { data: dataProviderConnected } = useQuery(query_prvListProviderConnected, {
        variables: {
            category_code: 'invoice'
        },
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataStores, loading: loadingDataStores } = useQuery(query_stores_channel, {
        variables: {
            context: 'order'
        },
        fetchPolicy: 'cache-and-network'
    });

    const optionStores = useMemo(() => {
        if (!dataStores?.sc_stores?.length) return []
        return dataStores?.sc_stores?.filter(store => !!store?.status)?.map(store => ({
            value: store?.id,
            label: store?.name,
            logo: dataStores?.op_connector_channels?.find(channel => channel?.code == store?.connector_channel_code)?.logo_asset_url,
            connector_channel_code: store?.connector_channel_code
        }));
    }, [dataStores])
    const [configInvoiceSetting, { loading }] = useMutation(mutate_configInvoiceSetting,
        { awaitRefetchQueries: true, refetchQueries: ['getInvoiceSetting'] }
    );

    console.log(dataInvoiceSetting)


    const [disconnectInvoiceSetting, { loading: disconnectLoading }] = useMutation(mutate_disconnectInvoicePartner,
        { awaitRefetchQueries: true, refetchQueries: ['getInvoiceSetting'] }
    );    

    const optionsProviderConnected = useMemo(() => {
        return dataProviderConnected?.prvListProviderConnected?.data?.map(item => ({
            ...item,
            label: item?.provider_name,
            value: item?.id,
        }))
    }, [dataProviderConnected]);

    const handleConfifInvoiceSetting = async () => {
        if (!variables?.fromTime && !!variables?.isAuto) {
            addToast(formatMessage({defaultMessage: 'Thời gian bắt đầu xuất hoá đơn là bắt buộc'}), { appearance: 'error' })
            return 
        }
        const { data } = await configInvoiceSetting({
            variables: {
                provider_connected_id: variables.providerConnectedId,
                date_type: variables.statusTimeCreateBill,
                from_date: variables.fromTime ? dayjs(variables.fromTime).format('YYYY-MM-DD') : null,
                is_auto: variables.isAuto ? 1 : 0,
                is_export_realtime: variables?.is_export_realtime,
                order_status: variables.order_status,
                is_verified: variables?.is_verified,
                auto_export_time: variables?.auto_export_time?.length ? variables?.auto_export_time : null,
                auto_apply_store_ids: variables?.stores || []
            }
        })

        if (!!data?.configInvoiceSetting?.success) {
            addToast(formatMessage({ defaultMessage: 'Cập nhật thành công' }), { appearance: 'success' })
            history.push('/finance/manage-finance-order')
            return
        }
        addToast(data?.configInvoiceSetting?.message || formatMessage({ defaultMessage: 'Cập nhật thất bại' }), { appearance: 'error' })
    }

    const handleDisconnect = async () => {
        try {
            const { data } = await disconnectInvoiceSetting({
                variables: {
                    partner_name: PARTNERNAME
                }
            })
            if (!!data?.disconnectInvoicePartner?.success) {
                addToast(formatMessage({ defaultMessage: 'Ngắt kết nối thành công' }), { appearance: 'success' })
                setVariables({
                    order_status: null,
                    statusTimeCreateBill: 'order_at',
                    isAuto: true,
                    fromTime: null
                })
                setConfirmDialog(false)
                return
            }
            addToast(formatMessage({ defaultMessage: 'Ngắt kết nối thất bại' }), { appearance: 'error' })
            setConfirmDialog(false)
        } catch (err) {
            console.log(err)
        }
    }
    return (
        <Card>
            {openDialog && <InfoConnectDialog show={openDialog} onHide={() => setOpenDialog(false)} />}
            <LoadingDialog show={loading || disconnectLoading} />
            {confirmDialog && <ConfirmDialog handleDisconnect={handleDisconnect} show={confirmDialog} onHide={() => setConfirmDialog(false)} />}
            {/* <div className='col-12 border-gray border-bottom pb-2'>
                <span className="text-dark" style={{ fontWeight: 700, fontSize: '14px' }}>Cài đặt xuất hóa đơn</span>
            </div> */}
            <div className='row col-7' style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '30% auto', alignItems: 'center', zIndex: 100 }}>
                    <div className='text-right'>Hệ thống cung cấp hóa đơn
                        <TooltipWrapper note={formatMessage({ defaultMessage: 'Đối tác hỗ trợ xuất hoá đơn.' })}>
                            <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                        </TooltipWrapper>
                    </div>
                    <ReSelectStandalone
                        isLoading={loadingInvoiceSetting}
                        // className="w-100 custom-select-warehouse"
                        // theme={(theme) => ({
                        //     ...theme,
                        //     borderRadius: 0,
                        //     colors: {
                        //         ...theme.colors,
                        //         primary: "#ff5629",
                        //     },
                        // })}
                        value={_.find(optionsProviderConnected, item => item?.value == variables.providerConnectedId)}
                        placeholder={formatMessage({ defaultMessage: 'Chọn hệ thống cung cấp' })}
                        options={optionsProviderConnected}
                        onChange={({ value }) => {
                            if (value) {
                                setVariables(prev => ({ ...prev, providerConnectedId: value }))
                            }

                        }}
                        formatOptionLabel={(option, labelMeta) => {
                            return <div>{option.label}</div>;
                        }}
                    />

                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '30% auto', alignItems: 'center', zIndex: 99 }}>
                    <div className='text-right'>{formatMessage({ defaultMessage: "Thời gian lập hoá đơn" })}
                        <TooltipWrapper note={formatMessage({ defaultMessage: 'Thời gian xác định ngày lập hoá đơn trên hệ thống đối tác tạo hoá đơn.' })}>
                            <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                        </TooltipWrapper>
                    </div>
                    <div>
                        <ReSelectStandalone
                            isDisabled={!variables.providerConnectedId}
                            // className="w-100 custom-select-warehouse"
                            // theme={(theme) => ({
                            //     ...theme,
                            //     borderRadius: 0,
                            //     colors: {
                            //         ...theme.colors,
                            //         primary: "#ff5629",
                            //     },
                            // })}
                            isLoading={loadingInvoiceSetting}
                            value={
                                _.find(_.omit(STATUS_TIME_ORDER), (_bill) => _bill?.value == variables['statusTimeCreateBill']) || STATUS_TIME_ORDER[0]
                            }
                            defaultValue={variables['statusTimeCreateBill']}
                            options={STATUS_TIME_ORDER}
                            onChange={({ value }) => {
                                if (value) {
                                    setVariables(prev => ({ ...prev, statusTimeCreateBill: value }))
                                }

                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{option.label}</div>;
                            }}
                        />
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '30% auto', alignItems: 'center', zIndex: 97 }}>
                    <div className='text-right'>{formatMessage({ defaultMessage: "Tự động xử lý hóa đơn" })}
                        <TooltipWrapper note={formatMessage({ defaultMessage: 'Hệ thống sẽ tự động xử lý và tạo hoá đơn nháp để xuất sang phần mềm xuất hoá đơn đối tác.' })}>
                            <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                        </TooltipWrapper>
                    </div>
                    <div className='d-flex justify-contend-end'>
                        <SwitchStandalone
                            checked={variables['isAuto']}
                            disabled={!variables.providerConnectedId}
                            size="default"
                            onChange={(checked) => {
                                setVariables((prev) => ({
                                ...prev,
                                isAuto: checked,
                                }));
                            }}
                        />
                        {/* <span className="switch" style={{ transform: 'scale(0.8)' }}>
                            <label>
                                <input
                                    type={'checkbox'}
                                    disabled={!variables.providerConnectedId}
                                    onChange={() => {
                                        setVariables(prev => ({ ...prev, isAuto: !prev['isAuto'] }))
                                    }}
                                    style={{ background: '#F7F7FA', border: 'none' }}
                                    checked={variables['isAuto']}
                                />
                                <span></span>
                            </label>
                        </span> */}
                    </div>
                </div>

                {!!variables['isAuto'] && <><div style={{ display: 'grid', gridTemplateColumns: '30% auto', alignItems: 'center', zIndex: 98 }}>
                    <div className='text-right'>{formatMessage({ defaultMessage: "Gian hàng áp dụng" })}
                    </div>
                    <ReSelectStandalone
                        isLoading={loadingDataStores}
                        // className="w-100 custom-select-warehouse"
                        // theme={(theme) => ({
                        //     ...theme,
                        //     borderRadius: 0,
                        //     colors: {
                        //         ...theme.colors,
                        //         primary: "#ff5629",
                        //     },
                        // })}
                        placeholder={formatMessage({defaultMessage: 'Chọn gian hàng'})}
                        isMulti={true}
                        isClearable={true}
                        value={optionStores?.filter(opt => (variables?.stores?.includes(opt?.value)))}
                        options={optionStores}
                        onChange={(values) => {
                            console.log(values)
                            if(!values?.length) {
                                setVariables(prev => ({ ...prev, stores: []}))
                            } else {
                                setVariables(prev => ({ ...prev, stores: values?.map(item => item?.value)}))
                            }
                        }}
                        formatOptionLabel={(option, labelMeta) => {
                            return <div> <img src={option.logo} style={{ width: 20, height: 20, marginRight: 8 }} /> {option.label}</div>
                        }}
                    />
                </div></>}

                {!!variables['isAuto'] && <>
                    <div style={{ display: 'grid', gridTemplateColumns: '30% auto', alignItems: 'center', zIndex: 96 }}>
                        <div className='text-right'>{formatMessage({ defaultMessage: "Trạng thái đối soát dữ liệu của đơn" })}
                            <TooltipWrapper note={formatMessage({ defaultMessage: 'Trạng thái đối soát dữ liệu tự động của hóa đơn.' })}>
                                <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                            </TooltipWrapper>
                        </div>
                        <div className='d-flex justify-contend-end'>
                            <SwitchStandalone
                                checked={variables['is_verified']}
                                size="default"
                                onChange={(checked) => {
                                    setVariables((prev) => ({
                                    ...prev,
                                    is_verified: checked,
                                    }));
                                }}
                            />
                            {/* <span className="switch" style={{ transform: 'scale(0.8)' }}>
                                <label>
                                    <input
                                        type={'checkbox'}
                                        onChange={() => {
                                            setVariables(prev => ({ ...prev, is_verified: !prev['is_verified'] }))
                                        }}
                                        style={{ background: '#F7F7FA', border: 'none' }}
                                        checked={variables['is_verified']}
                                    />
                                    <span></span>
                                </label>
                            </span> */}
                        </div>
                    </div>

                    {/* Trạng thái đơn cần xuất */}
                    <div style={{ display: 'grid', gridTemplateColumns: '30% auto', alignItems: 'center', zIndex: 95 }}>
                        <div className='text-right'>{formatMessage({ defaultMessage: 'Trạng thái đơn cần xuất' })}
                            <TooltipWrapper note={formatMessage({ defaultMessage: 'Trạng thái đơn cần xuất' })}>
                                <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                            </TooltipWrapper>
                        </div>
                        <ReSelectStandalone
                            isLoading={loadingInvoiceSetting}
                            // className="w-100 custom-select-warehouse"
                            // theme={(theme) => ({
                            //     ...theme,
                            //     borderRadius: 0,
                            //     colors: {
                            //         ...theme.colors,
                            //         primary: "#ff5629",
                            //     },
                            // })}
                            value={INVOICE_EXPORT_STATUS_OPTIONS.find(option => option.value === variables.order_status)}
                            placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                            options={INVOICE_EXPORT_STATUS_OPTIONS}
                            onChange={(option) => {
                                if (option) {
                                    setVariables(prev => ({ ...prev, order_status: option.value }))
                                }
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{formatMessage(option.label)}</div>;
                            }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '30% auto', alignItems: 'center' }}>
                        <div className='text-right'>{formatMessage({ defaultMessage: "Xuất ngay khi đủ điều kiện" })}
                        </div>
                        <div className='d-flex justify-contend-end tw-ml-2'>
                            <SwitchStandalone
                                checked={variables['is_export_realtime']}
                                size="default"
                                onChange={(checked) => {
                                    setVariables((prev) => ({
                                        ...prev,
                                        is_export_realtime: !!prev['is_export_realtime'] ? 0 : 1,
                                    }));
                                }}
                            />
                            {/* <span className="switch" style={{ transform: 'scale(0.8)' }}>
                                <label>
                                    <input
                                        type={'checkbox'}
                                        onChange={() => {
                                            setVariables(prev => ({ ...prev, is_export_realtime: !!prev['is_export_realtime'] ? 0 : 1 }))
                                        }}
                                        style={{ background: '#F7F7FA', border: 'none' }}
                                        checked={!!variables['is_export_realtime']}
                                    />
                                    <span></span>
                                </label>
                            </span> */}
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '30% auto', alignItems: 'center' }}>
                        <div className='text-right'>{formatMessage({ defaultMessage: "Xuất theo khung giờ" })}
                        </div>
                        <div className='d-flex justify-contend-end tw-ml-2'>
                            <SwitchStandalone
                                checked={variables['auto_export_time']}
                                size="default"
                                onChange={(checked) => {
                                    setVariables((prev) => ({
                                        ...prev,
                                        auto_export_time: checked
                                            ? ['03:00:00', '06:00:00']
                                            : null,
                                    }));
                                }}
                            />
                            {/* <span className="switch" style={{ transform: 'scale(0.8)' }}>
                                <label>
                                    <input
                                        type={'checkbox'}
                                        onChange={() => {
                                            if (variables['auto_export_time']?.length) {
                                                setVariables(prev => ({ ...prev, auto_export_time: null }))
                                            } else {
                                                setVariables(prev => ({ ...prev, auto_export_time: ['03:00:00', '06:00:00'] }))
                                            }
                                        }}
                                        style={{ background: '#F7F7FA', border: 'none' }}
                                        checked={!!variables['auto_export_time']?.length}
                                    />
                                    <span></span>
                                </label>
                            </span> */}
                        </div>
                    </div>

                    {!!variables?.auto_export_time?.length && <div style={{ display: 'grid', gridTemplateColumns: '30% auto', alignItems: 'center', marginBottom:10 }}>
                        <div></div>
                        <div className='d-flex' style={{gap: 10}}>
                            <span>{formatMessage({defaultMessage: 'Khung giờ:'})}</span>
                            {TIME_OPTIONS?.map(opt => {
                                return <div className="d-flex justify-content-center" >
                                <div className='d-flex'>
                                    <Checkbox
                                        inputProps={{
                                            'aria-label': 'checkbox',
                                        }}
                                        size='checkbox-md'
                                        isSelected={variables[`auto_export_time`]?.includes(opt?.value)}
                                        onChange={() => {
                                            if(variables[`auto_export_time`]?.includes(opt?.value)) {
                                                if (variables[`auto_export_time`]?.length <=1) {
                                                    addToast(formatMessage({defaultMessage: 'Tối thiểu phải chọn 1 mốc thời gian'}), {appearance: 'error'})
                                                    return
                                                }
                                                setVariables(prev => ({ ...prev, auto_export_time: prev?.auto_export_time?.filter(item => item != opt?.value) }))
                                            } else if(!variables[`auto_export_time`]?.includes(opt?.value)) {
                                                setVariables(prev => ({ ...prev, auto_export_time: [...prev?.auto_export_time, opt?.value] }))
                                            }
                                        }}
                                    />
                                    <span>{opt?.label}</span>
                                </div>
                            </div>
                            })}
                        </div>
                    </div>}

                    <div style={{ display: 'grid', gridTemplateColumns: '30% auto', alignItems: 'center', zIndex: 93 }}>
                        <div className='text-right'>{formatMessage({ defaultMessage: "Thời gian bắt đầu xuất hoá đơn" })}
                            <TooltipWrapper note={formatMessage({ defaultMessage: 'Thời gian hệ thống bắt đầu thực hiện xử lý tạo hoá đơn tự động.' })}>
                                <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                            </TooltipWrapper>
                        </div>
                        <div>
                            <DatePicker
                                disabled={!variables.providerConnectedId}
                                onChange={value => {
                                    if (!!value) {
                                        setVariables(prev => ({ ...prev, fromTime: value }))
                                    } else {
                                        setVariables(prev => ({ ...prev, fromTime: null }))
                                    }

                                }}
                                value={variables['fromTime']}
                                // disabledDate={disabledPastDate}
                                format={"dd/MM/yyyy"}
                                placeholder="Thời gian bắt đầu"
                                className="w-100 custome__style__input__date_filter" />
                        </div>
                    </div>
                </>}
                

                <div className='d-flex justify-content-end mt-4'>
                    <AuthorizationWrapper keys={['setting_finance_action']}>
                        <Button
                            onClick={handleConfifInvoiceSetting}
                            disabled={!variables.providerConnectedId || loading}
                        >
                            {formatMessage({ defaultMessage: "Cập nhật" })}
                        </Button>
                    </AuthorizationWrapper>
                </div>
            </div>


        </Card>
    )
}

export default SettingExportBill