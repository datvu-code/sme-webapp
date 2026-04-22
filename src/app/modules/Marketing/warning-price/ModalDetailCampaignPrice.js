import React, { useMemo } from 'react'
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import HoverImage from '../../../../components/HoverImage'
import InfoProduct from '../../../../components/InfoProduct'
import { formatNumberToCurrency } from '../../../../utils'
import dayjs from 'dayjs'
import Table from 'rc-table'
import queryString from 'querystring';
import { useQuery } from '@apollo/client'
import query_mktListWarningVariantPrice from '../../../../graphql/query_mktListWarningVariantPrice'
import { ADD_ON_DEAL, CREATE_ON_UPS, DISCOUNT, FLASH_SALE, IMPACT, LAZADA_CAMPAIGN_TYPE, LAZADA_SPECIAL_TYPE, LOADED, OPTIONS_TYPE_MARKETING2, SHOPEE_CAMPAIGN_TYPE, TIKTOK_CAMPAIGN_TYPE, VOUCHER } from '../contexts/marketing-constants'
import { BASE_PATH_CAMPAIGN } from '../Constants'
import { toAbsoluteUrl } from '../../../../_metronic/_helpers'
const ModalDetailCampaignPrice = ({ currentVariantData, onHide }) => {
    const { formatMessage } = useIntl()

    const { data: detailDataWarning } = useQuery(query_mktListWarningVariantPrice, {
        variables: {
            connector_channel_code: currentVariantData?.connector_channel_code,
            store_id: currentVariantData?.store_id,
            warning_variant_id: currentVariantData?.id
        }
    })
    const columns = useMemo(() => [
        {
            title: formatMessage({ defaultMessage: 'Tên chương trình' }),
            dataIndex: 'name',
            key: 'name',
            width: "25%",
            render: (text, record) => {
                return <span
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                        // đống điều kiện này là bê từ màn ds CTKM sang
                        const campaignType = record?.campaign?.type;
                        const source = record?.campaign?.source
                        const connector_channel_code = record?.campaign?.connector_channel_code;
                        const isOther = campaignType == LAZADA_SPECIAL_TYPE;
                        const _object_type = record?.campaign?.object_type;
                        const text_status = record?.campaign?.text_status;
                        const status = record?.campaign?.status;

                        const edit = (text_status == 'Sắp diễn ra' || (text_status == 'Đang diễn ra' && !(record?.campaign?._type == FLASH_SALE && connector_channel_code == "shopee")) || status == 1)
                        const isOtherVoucher = _object_type == VOUCHER &&
                            ((![LAZADA_CAMPAIGN_TYPE.TYPE_VOUCHER_FOLLOW_STORE_LAZADA.type, LAZADA_CAMPAIGN_TYPE.TYPE_VOUCHER_LAZADA.type, LAZADA_CAMPAIGN_TYPE.TYPE_VOUCHER_LIVE_STREAM_LAZADA.type, LAZADA_CAMPAIGN_TYPE.TYPE_VOUCHER_PRIVATE_LAZADA.type].includes(campaignType)
                                && connector_channel_code == 'lazada')
                                || ((![SHOPEE_CAMPAIGN_TYPE.TYPE_VOUCHER_SHOPEE.type, SHOPEE_CAMPAIGN_TYPE.TYPE_VOUCHER_PRIVATE.type].includes(campaignType) && connector_channel_code == 'shopee')));

                        const caseExisted = !!Object.values(SHOPEE_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == IMPACT && v.source == source)
                            || !!Object.values(TIKTOK_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == IMPACT && v.source == source)
                            || !!Object.values(LAZADA_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == IMPACT && v.source == source)

                        const caseCreateNew = !!Object.values(SHOPEE_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == CREATE_ON_UPS && v.source == source)
                            || !!Object.values(TIKTOK_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == CREATE_ON_UPS && v.source == source)
                            || !!Object.values(LAZADA_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == CREATE_ON_UPS && v.source == source)
                        const caseCreateNewCampaign = _object_type == DISCOUNT || _object_type == VOUCHER // chú ý cái này luôn phải đi kèm với caseCreateNew
                        const hasEditAction = (!isOther && _object_type == ADD_ON_DEAL) || (caseCreateNew && caseCreateNewCampaign && (text_status == 'Sắp diễn ra' || text_status == 'Chưa duyệt' || text_status == 'Đang diễn ra'))
                        const hasDetailAction = ((text_status == 'Đã kết thúc' || isOther || text_status == 'Đang đồng bộ') && _object_type == ADD_ON_DEAL) || (caseCreateNew && text_status == 'Đã kết thúc' && caseCreateNewCampaign)

                        const caseLoaded = !!Object.values(SHOPEE_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == LOADED && v.source == source)
                            || !!Object.values(TIKTOK_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == LOADED && v.source == source)
                            || !!Object.values(LAZADA_CAMPAIGN_TYPE).find(v => v.type == campaignType && v.note == LOADED && v.source == source)

                        let object_type = record?.campaign?.object_type
                        if ([SHOPEE_CAMPAIGN_TYPE.TYPE_FLASH_SALE_SHOPEE.type, TIKTOK_CAMPAIGN_TYPE.TYPE_FLASH_SALE_TIKOK.type].includes(campaignType)) {
                            object_type = FLASH_SALE// update ngày 16/1: chia lại chương trình khuyến mại thành nhiều type => không còn object_type là flash_sale nữa => chỗ này phải xử lý lại, các constant kia là unique
                        }
                        const v2 = [SHOPEE_CAMPAIGN_TYPE.TYPE_ADD_ON_DEAL.type, SHOPEE_CAMPAIGN_TYPE.TYPE_DISCOUNT_PROMOTION_COMBO.type, TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_PACKAGE_DEAL.type, TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_BULK_DEAL.type].includes(+campaignType);
                        if (caseExisted && !isOther && !isOtherVoucher && edit) {
                            const basePath = BASE_PATH_CAMPAIGN?.[object_type] + (v2 ? "-v2" : "")
                            if (status != 1) {
                                window.open(`${basePath}/${record?.campaign?.id}?${queryString.stringify({
                                    action: 'edit',
                                    type: 2,
                                    ...(object_type == ADD_ON_DEAL ? {
                                        typeGift: 2
                                    } : {})
                                })}`, "_blank")
                            } else {
                                window.open(`${basePath}/${record?.campaign?.id}?action=edit`, "_blank")
                            }
                        }
                        else if (caseCreateNew && hasEditAction) {
                            const basePath = BASE_PATH_CAMPAIGN?.[object_type] + (v2 ? "-v2" : "")
                            if (status != 1) {
                                window.open(`${basePath}/${record?.campaign?.id}?${queryString.stringify({
                                    action: 'edit',
                                    type: 2,
                                    ...(object_type == ADD_ON_DEAL ? {
                                        typeGift: 2
                                    } : {})
                                })}`, "_blank")
                            } else {
                                window.open(`${basePath}/${record?.campaign?.id}?action=edit`, "_blank")
                            }
                        }
                        else if (caseExisted && (text_status == 'Đã kết thúc' || isOther || isOtherVoucher || text_status == 'Đang đồng bộ' || (text_status == 'Đang diễn ra' && campaign?._type == FLASH_SALE && connector_channel_code == "shopee"))) {
                            const basePath = BASE_PATH_CAMPAIGN?.[object_type] + (v2 ? "-v2" : "")
                            window.open(`${basePath}/${record?.campaign?.id}?${queryString.stringify({
                                type: 2,
                                ...(object_type == ADD_ON_DEAL ? {
                                    typeGift: 2
                                } : {})
                            })}`, "_blank")
                        }
                        else if (caseCreateNew && hasDetailAction) {
                            const basePath = BASE_PATH_CAMPAIGN?.[object_type] + (v2 ? "-v2" : "")
                            window.open(`${basePath}/${record?.campaign?.id}?${queryString.stringify({
                                type: 2,
                                ...(object_type == ADD_ON_DEAL ? {
                                    typeGift: 2
                                } : {})
                            })}`, "_blank")
                        }
                        else if (caseLoaded) {
                            const basePath = BASE_PATH_CAMPAIGN?.[object_type] + (v2 ? "-v2" : "")
                            window.open(`${basePath}/${record?.campaign?.id}?${queryString.stringify({
                                type: 2,
                                ...(object_type == ADD_ON_DEAL ? {
                                    typeGift: 2
                                } : {})
                            })}`, "_blank")
                        }
                    }}>{record?.campaign?.name}</span>
            },
        },
        {
            title: formatMessage({ defaultMessage: 'Chương trình' }),
            dataIndex: 'label',
            key: 'label',
            width: "25%",
            render: (text, record) => {
                const cp = OPTIONS_TYPE_MARKETING2[record?.campaign?.connector_channel_code]?.find(cp => cp?.type == record?.campaign?.type)
                const group_index = record?.group_index;
                let tag = ""
                if (cp?.type == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_TAB_TIKTOK_FLASHSALE.type || cp?.type == TIKTOK_CAMPAIGN_TYPE.TYPE_DISCOUNT_JOIN_PORT_PRICE.type) {
                    if (group_index == 1)
                        tag = "Giảm giá"
                    if (group_index == 2)
                        tag = "Combo"
                    if (group_index == 3)
                        tag = "Mã giảm giá shop"
                    if (group_index == 4)
                        tag = "Mã giảm giá sàn"
                }
                return <span>{cp?.title} {!!tag && `(${tag})`}</span>
            },
        },
        {
            title: formatMessage({ defaultMessage: 'Mức giảm (%)' }),
            dataIndex: 'percent',
            key: 'percent',
            render: (text, record) => {
                const percent = parseFloat((record?.discount_amount / record?.price_input * 100).toFixed(2));
                let discounted_tooltip = record?.discounted_tooltip;
                return <span >{percent}%
                    {!!discounted_tooltip && <OverlayTrigger
                        overlay={
                            <Tooltip>
                                {discounted_tooltip}
                            </Tooltip>
                        }
                    >
                        <i className="fas fa-info-circle" style={{ fontSize: "14px" }}></i>
                    </OverlayTrigger>}
                </span>
            },
            width: "15%"
        },
        {
            title: formatMessage({ defaultMessage: 'Số tiền giảm (đ)' }),
            dataIndex: 'discount_amount',
            key: 'discount_amount',
            render: (text, record) => {
                return <div className='d-flex'> <span className='mr-2'>{formatNumberToCurrency(text)}đ </span>{record.is_apply_max_price_in_group == 1 && (<svg width="16" height="15" viewBox="0 0 16 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.93795 2.01595C7.95755 2.0052 7.97959 1.99969 8.00195 1.99995C8.02396 1.99986 8.04564 2.00537 8.06495 2.01595C8.08781 2.02966 8.10649 2.04938 8.11895 2.07295L14.9759 13.74C15.0119 13.8 15.0109 13.864 14.9779 13.923C14.9653 13.9472 14.9467 13.9678 14.9239 13.983C14.9041 13.9951 14.8812 14.001 14.8579 14H1.14595C1.12273 14.0011 1.09972 13.9952 1.07995 13.983C1.0572 13.9678 1.03863 13.9472 1.02595 13.923C1.00947 13.8952 1.00094 13.8634 1.00129 13.8312C1.00164 13.7989 1.01086 13.7673 1.02795 13.74L7.88395 2.07295C7.89644 2.04941 7.91511 2.0297 7.93795 2.01595ZM8.98195 1.56595C8.88296 1.39352 8.74022 1.25025 8.56815 1.15062C8.39608 1.051 8.20078 0.998535 8.00195 0.998535C7.80312 0.998535 7.60781 1.051 7.43574 1.15062C7.26367 1.25025 7.12094 1.39352 7.02195 1.56595L0.164946 13.233C-0.292054 14.011 0.255946 15 1.14495 15H14.8579C15.7469 15 16.2959 14.01 15.8379 13.233L8.98195 1.56595Z" fill="#FF0000"></path><path d="M7.00195 12C7.00195 11.8686 7.02781 11.7386 7.07807 11.6173C7.12832 11.4959 7.20198 11.3857 7.29484 11.2928C7.3877 11.2 7.49794 11.1263 7.61926 11.0761C7.74059 11.0258 7.87062 11 8.00195 11C8.13327 11 8.2633 11.0258 8.38463 11.0761C8.50595 11.1263 8.61619 11.2 8.70905 11.2928C8.80191 11.3857 8.87557 11.4959 8.92583 11.6173C8.97608 11.7386 9.00195 11.8686 9.00195 12C9.00195 12.2652 8.89659 12.5195 8.70905 12.7071C8.52152 12.8946 8.26716 13 8.00195 13C7.73673 13 7.48238 12.8946 7.29484 12.7071C7.1073 12.5195 7.00195 12.2652 7.00195 12ZM7.09995 5.99495C7.08663 5.86879 7.09999 5.74124 7.13915 5.62058C7.17831 5.49992 7.2424 5.38883 7.32726 5.29454C7.41213 5.20024 7.51587 5.12485 7.63176 5.07323C7.74764 5.02162 7.87309 4.99495 7.99995 4.99495C8.12681 4.99495 8.25225 5.02162 8.36813 5.07323C8.48402 5.12485 8.58776 5.20024 8.67263 5.29454C8.75749 5.38883 8.82158 5.49992 8.86075 5.62058C8.89991 5.74124 8.91326 5.86879 8.89995 5.99495L8.54995 9.50195C8.53819 9.63972 8.47515 9.76806 8.3733 9.86159C8.27145 9.95511 8.13822 10.007 7.99995 10.007C7.86167 10.007 7.72844 9.95511 7.62659 9.86159C7.52474 9.76806 7.46171 9.63972 7.44995 9.50195L7.09995 5.99495Z" fill="#FF0000"></path></svg>)}</div>
            },
            width: "15%"
        },
        {
            title: formatMessage({ defaultMessage: 'Thời gian áp dụng' }),
            dataIndex: 'timeValues',
            key: 'timeValues',
            render: (text, record) => {
                const startDate = dayjs.unix(record?.campaign?.start_time).format('DD/MM/YYYY HH:mm')
                const endDate = dayjs.unix(record?.campaign?.end_time).format('DD/MM/YYYY HH:mm')
                return <span >{startDate} - {endDate}</span>
            },
            width: "20%"
        },
    ], [detailDataWarning])

    return (
        <Modal show={!!currentVariantData} onHide={onHide} size="xl">
            <Modal.Header closeButton style={{ flexDirection: "column", alignItems: "flex-start" }}>
                <Modal.Title>{formatMessage({ defaultMessage: 'Cảnh báo vi phạm giá' })}</Modal.Title>
                <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'start', justifyContent: 'space-between', width: '100%', marginTop: 16 }}>
                    <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
                        <div style={{
                            backgroundColor: '#F7F7FA',
                            width: 68, height: 68,
                            borderRadius: 8,
                            overflow: 'hidden',
                            minWidth: 68
                        }} className='mr-6' >
                            {!!currentVariantData?.variant_asset && <HoverImage
                                placement="right"
                                defaultSize={{ width: 68, height: 68 }}
                                size={{ width: 320, height: 320 }}
                                url={currentVariantData?.variant_asset}
                            />}
                        </div>
                        <div>
                            <InfoProduct
                                name={currentVariantData?.name}
                                short={true}
                                sku={currentVariantData?.sku}
                                url={`/product-stores/edit/${currentVariantData?.sc_product_id}`}
                            />
                            <p style={{ fontSize: 12 }} className="text-secondary-custom">{currentVariantData?.variant_name_attr}</p>
                            <div style={{ fontWeight: 600 }}> {formatMessage({ defaultMessage: 'Giá niêm yết' })}: {formatNumberToCurrency(currentVariantData?.price)}đ</div>
                            <div style={{ color: "#0a5dc2", fontWeight: 600 }}> {formatMessage({ defaultMessage: 'Giá tối thiểu' })}: {formatNumberToCurrency(currentVariantData?.min_price)}đ</div>
                        </div>
                    </div>
                    <div style={{ borderRadius: 6, backgroundColor: "#F7F7FA", padding: "8px 16px", height: "100%", fontWeight: 600 }}>
                        {formatMessage({ defaultMessage: 'Số khoảng thời gian vi phạm' })}:&nbsp;
                        <span className='text-primary' style={{}}>{detailDataWarning?.mktListWarningVariantPrice?.length}</span>
                    </div>
                </div>
            </Modal.Header>
            <Modal.Body>
                <div>
                    <div className='modal-title h4'>{formatMessage({ defaultMessage: 'Chi tiết các khoảng thời gian vi phạm' })}</div>
                    <div>
                        {detailDataWarning?.mktListWarningVariantPrice?.map((item, index) => (
                            <div key={index}>
                                <div className="warning-card d-flex align-items-center justify-content-between cursor-pointer"
                                    style={{ border: '1px solid #ccc', borderRadius: '6px', padding: '16px', marginTop: '16px', backgroundColor: '#F7F7FA' }}
                                    onClick={() => {
                                        const campaignTableContainer = document.getElementById(`campaign-table-container-${index}`)
                                        const campaignTable = document.getElementById(`campaign-table-${index}`)
                                        if (campaignTableContainer.style.height === "0px") {
                                            campaignTableContainer.style.height = campaignTable.clientHeight + 2 + "px"
                                        } else {
                                            campaignTableContainer.style.height = "0px"
                                        }
                                    }} >
                                    <div className="warning-title" style={{ fontWeight: 600 }}>
                                        {formatMessage({ defaultMessage: 'Khoảng thời gian' })}&nbsp;{index + 1}:&nbsp;{dayjs(item.from_time).format('DD/MM/YYYY HH:mm')}-{dayjs(item.to_time).format('DD/MM/YYYY HH:mm')}
                                    </div>
                                    <div className='d-flex align-items-center justify-content-between' style={{ width: "300px" }}>
                                        <div className="warning-details">
                                            <div>{formatMessage({ defaultMessage: 'Giá cuối' })}:&nbsp;<span style={{ fontWeight: 600 }}>{formatNumberToCurrency(item.apply_campaign_price)}đ</span></div>
                                            <div>{formatMessage({ defaultMessage: 'Mức vi phạm' })}:&nbsp;<span className='text-primary' style={{ fontWeight: 600 }}>{formatNumberToCurrency(item?.apply_campaign_price - currentVariantData?.min_price)}đ ({((item?.apply_campaign_price - currentVariantData?.min_price) / currentVariantData?.min_price * 100).toFixed(1)}%)</span></div>
                                        </div>
                                        <ExpandIconButton />
                                    </div>
                                </div>
                                <div id={`campaign-table-container-${index}`} style={{ height: 0, overflow: "hidden", transition: "height 0.3s ease-in-out" }}>
                                    <div id={`campaign-table-${index}`}>
                                        <Table
                                            className="upbase-table"
                                            columns={columns}
                                            data={item.warningVariantCampaigns}
                                            tableLayout="auto"
                                        />
                                        <div className='d-flex align-items-center justify-content-end mt-2'><svg className='mr-2' width="16" height="15" viewBox="0 0 16 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.93795 2.01595C7.95755 2.0052 7.97959 1.99969 8.00195 1.99995C8.02396 1.99986 8.04564 2.00537 8.06495 2.01595C8.08781 2.02966 8.10649 2.04938 8.11895 2.07295L14.9759 13.74C15.0119 13.8 15.0109 13.864 14.9779 13.923C14.9653 13.9472 14.9467 13.9678 14.9239 13.983C14.9041 13.9951 14.8812 14.001 14.8579 14H1.14595C1.12273 14.0011 1.09972 13.9952 1.07995 13.983C1.0572 13.9678 1.03863 13.9472 1.02595 13.923C1.00947 13.8952 1.00094 13.8634 1.00129 13.8312C1.00164 13.7989 1.01086 13.7673 1.02795 13.74L7.88395 2.07295C7.89644 2.04941 7.91511 2.0297 7.93795 2.01595ZM8.98195 1.56595C8.88296 1.39352 8.74022 1.25025 8.56815 1.15062C8.39608 1.051 8.20078 0.998535 8.00195 0.998535C7.80312 0.998535 7.60781 1.051 7.43574 1.15062C7.26367 1.25025 7.12094 1.39352 7.02195 1.56595L0.164946 13.233C-0.292054 14.011 0.255946 15 1.14495 15H14.8579C15.7469 15 16.2959 14.01 15.8379 13.233L8.98195 1.56595Z" fill="#FF0000"></path><path d="M7.00195 12C7.00195 11.8686 7.02781 11.7386 7.07807 11.6173C7.12832 11.4959 7.20198 11.3857 7.29484 11.2928C7.3877 11.2 7.49794 11.1263 7.61926 11.0761C7.74059 11.0258 7.87062 11 8.00195 11C8.13327 11 8.2633 11.0258 8.38463 11.0761C8.50595 11.1263 8.61619 11.2 8.70905 11.2928C8.80191 11.3857 8.87557 11.4959 8.92583 11.6173C8.97608 11.7386 9.00195 11.8686 9.00195 12C9.00195 12.2652 8.89659 12.5195 8.70905 12.7071C8.52152 12.8946 8.26716 13 8.00195 13C7.73673 13 7.48238 12.8946 7.29484 12.7071C7.1073 12.5195 7.00195 12.2652 7.00195 12ZM7.09995 5.99495C7.08663 5.86879 7.09999 5.74124 7.13915 5.62058C7.17831 5.49992 7.2424 5.38883 7.32726 5.29454C7.41213 5.20024 7.51587 5.12485 7.63176 5.07323C7.74764 5.02162 7.87309 4.99495 7.99995 4.99495C8.12681 4.99495 8.25225 5.02162 8.36813 5.07323C8.48402 5.12485 8.58776 5.20024 8.67263 5.29454C8.75749 5.38883 8.82158 5.49992 8.86075 5.62058C8.89991 5.74124 8.91326 5.86879 8.89995 5.99495L8.54995 9.50195C8.53819 9.63972 8.47515 9.76806 8.3733 9.86159C8.27145 9.95511 8.13822 10.007 7.99995 10.007C7.86167 10.007 7.72844 9.95511 7.62659 9.86159C7.52474 9.76806 7.46171 9.63972 7.44995 9.50195L7.09995 5.99495Z" fill="#FF0000"></path></svg> <b style={{ fontStyle: 'italic' }}>Chương trình có mức giảm giá cao đang ảnh hưởng đến giá bán sản phẩm.</b></div>

                                    </div>
                                </div>

                            </div>
                        ))}
                    </div>
                </div>
            </Modal.Body>
            <Modal.Footer>
                <div onClick={onHide} style={{ cursor: "pointer", border: "1px solid #ccc", borderRadius: 6, padding: "8px 16px" }} className='btn'>{formatMessage({ defaultMessage: 'Đóng' })}</div>
            </Modal.Footer>
        </Modal>
    )
}

const ExpandIconButton = ({ onClick }) => {
    return (
        <svg onClick={onClick} style={{ cursor: "pointer" }} xmlns="http://www.w3.org/2000/svg" width="16" height="16" class="bi bi-caret-down-square-fill" fill="#0a5dc2" viewBox="0 0 16 16">
            <path d="M0 2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm4 4a.5.5 0 0 0-.374.832l4 4.5a.5.5 0 0 0 .748 0l4-4.5A.5.5 0 0 0 12 6z" />
        </svg>
    )
}

export default ModalDetailCampaignPrice