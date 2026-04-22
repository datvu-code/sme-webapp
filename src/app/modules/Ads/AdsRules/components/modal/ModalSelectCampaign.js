import React, { useMemo, useState, useEffect } from 'react'
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { useSelectCampaign } from '../../hooks/useSelectCampaign'
import Table from 'rc-table'
import { toAbsoluteUrl } from '../../../../../../_metronic/_helpers'
import { formatNumberToCurrency } from '../../../../../../utils'
import Select from 'react-select'
import styles from '../../styles/AdsListRule.module.css'
import campaignStatusStyles from '../../styles/MutationAdsRuleForm.module.css'
import { CAMPAIGN_STATUS_MAP, CAMPAIGN_TYPE, SEARCH_TYPE_OPTIONS_CAMPAIGN } from '../../constants/AdsRuleConstant'
import { SimplePagination } from '../form/SimplePagination'
import { WarningIconLine } from '../../../icons/warning-icon-line'
import { InfoOulineIcon } from '../../../icons'
import { useFormikContext } from 'formik'
import { ADS_RULE_SCRIPT } from '../AdsRuleScript'

const DEFAULT_PAGE_SIZE = 5
const DEFAULT_PAGE = 1

const ModalSelectCampaign = ({ show, onHide, onConfirm, selectedCampaignProp }) => {
    const { formatMessage } = useIntl()
    const [searchInput, setSearchInput] = useState('') // Input value
    const [searchQuery, setSearchQuery] = useState('') // Actual search query sent to API
    const [page, setPage] = useState(DEFAULT_PAGE)
    const [selectedCampaign, setSelectedCampaign] = useState(null)
    const [statusFilter, setStatusFilter] = useState('')
    const [campaignTypeFilter, setCampaignTypeFilter] = useState('')
    const [searchTypeFilter, setSearchTypeFilter] = useState(SEARCH_TYPE_OPTIONS_CAMPAIGN[0]?.value || '')
    const [advertiserFilter, setAdvertiserFilter] = useState('')

    const { values } = useFormikContext()

    console.log(values[ADS_RULE_SCRIPT.advertiser]);

    // Sync selectedCampaign với prop từ bên ngoài khi mở modal
    useEffect(() => {
        if (show) {
            setPage(1)
            setSearchInput('')
            setSearchQuery('')
            setStatusFilter('')
            setCampaignTypeFilter('')
            setSearchTypeFilter(SEARCH_TYPE_OPTIONS_CAMPAIGN[0]?.value || '')
            setAdvertiserFilter(values[ADS_RULE_SCRIPT.advertiser] || '')
            if (selectedCampaignProp) {
                setSelectedCampaign(selectedCampaignProp)
            } else if (selectedCampaignProp == null || selectedCampaignProp == undefined) {
                setSelectedCampaign(null)
            }
        }
    }, [show, selectedCampaignProp])

    const { campaigns, total, loadingCampaigns } = useSelectCampaign(page, searchQuery, statusFilter, campaignTypeFilter, searchTypeFilter, advertiserFilter);

    const statusOptions = useMemo(
        () => [
            {
                label: formatMessage({ defaultMessage: "Tất cả" }),
                value: '',
            },
            ...CAMPAIGN_STATUS_MAP.map(item => ({
                label: item.label,
                value: item.value,
            }))
        ],
        []
    );

    const campaignTypeOptions = useMemo(
        () => [
            {
                label: formatMessage({ defaultMessage: "Tất cả" }),
                value: '',
            },
            ...CAMPAIGN_TYPE.map(item => ({
                label: item.label,
                value: item.value,
            }))
        ],
        []
    );

    const columns = useMemo(() => [
        {
            title: (
                <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr', columnGap: 8, alignItems: 'center' }}>
                    <span style={{ textAlign: 'center !important' }}></span>
                    <span style={{ textAlign: 'left !important', display: 'flex', alignItems: 'center' }}>
                        {formatMessage({ defaultMessage: 'ID chiến dịch' })}
                    </span>
                </div>
            ),
            dataIndex: 'ref_id',
            key: 'ref_id',
            width: 150,
            align: 'left',
            render: (value, record) => {
                const currentSelected = selectedCampaign || selectedCampaignProp;
                const isSelected = currentSelected?.ref_id == value;
                const isDisabled = record?.autoConfigRule?.name;
                return (
                    <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr', columnGap: 8, alignItems: 'center' }}>
                        <label
                            className={`${campaignStatusStyles['custom-radio']}`}
                            onClick={(e) => {
                                if (!isDisabled) {
                                    e.preventDefault();
                                    setSelectedCampaign(record);
                                }
                            }}
                            style={{ cursor: isDisabled ? 'not-allowed' : 'pointer' }}
                        >
                            <input
                                type="radio"
                                name="campaign"
                                value={value}
                                checked={isSelected}
                                onChange={() => {
                                    if (!isDisabled) {
                                        setSelectedCampaign(record)
                                    }
                                }}
                                disabled={isDisabled}
                            />
                            <span className={`${campaignStatusStyles['radio-mark']}`}></span>
                        </label>
                        <span className='line-clamp-single-line' style={{ maxWidth: 140, display: 'flex', alignItems: 'center' }}>{value || '--'}</span>
                        <span>

                        </span>
                    </div>
                )
            }
        },
        {
            title: formatMessage({ defaultMessage: "Tên chiến dịch" }),
            dataIndex: 'name',
            key: 'name',
            width: 200,
            align: 'left',
            render: (value, record) => {
                return (<div className='d-flex align-items-center'>
                    <span className='line-clamp-single-line mr-3' style={{ maxWidth: 230 }}>{value || '--'}</span>
                    {record?.autoConfigRule?.name && (
                        <OverlayTrigger
                            overlay={<Tooltip>{formatMessage({ defaultMessage: "Chiến dịch này đang được áp dụng quy tắc nên không thể tạo quy tắc mới." })}</Tooltip>}
                        >
                            <span style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
                                <WarningIconLine />
                            </span>
                        </OverlayTrigger>
                    )}
                </div>)
            }
        },
        {
            title: formatMessage({ defaultMessage: "Trạng thái" }),
            dataIndex: 'status',
            key: 'status',
            width: 100,
            align: 'left',
            render: (value) => {
                return (
                    <div
                        className={`${campaignStatusStyles['campaign-status-tag']}`}
                        style={{ backgroundColor: CAMPAIGN_STATUS_MAP.find(item => item.value == value)?.color, color: CAMPAIGN_STATUS_MAP.find(item => item.value == value)?.colorText }}
                    >
                        {CAMPAIGN_STATUS_MAP.find(item => item.value == value)?.label}
                    </div>
                )
            }
        },
        {
            title: formatMessage({ defaultMessage: "Ngân sách hàng ngày" }),
            dataIndex: 'budget',
            key: 'budget',
            width: 150,
            align: 'left',
            render: (value) => {
                return (
                    <span className='line-clamp-single-line' style={{ maxWidth: 100 }}>{`${formatNumberToCurrency(value)}đ` || '--'}</span>
                )
            }
        },
        {
            title: formatMessage({ defaultMessage: "Quy tắc hiện tại" }),
            dataIndex: 'autoConfigRule',
            key: 'autoConfigRule',
            width: 130,
            align: 'left',
            render: (value) => {
                return (
                    <span className='line-clamp-single-line' style={{ maxWidth: 100 }}>{value?.name || '--'}</span>
                )
            }
        }
    ], [formatMessage, selectedCampaign, selectedCampaignProp]);

    return (
        <Modal show={show} onHide={onHide} centered size="xl">
            <Modal.Title style={{ padding: '16px 21px 0 21px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'start' }}>
                {formatMessage({ defaultMessage: "Chọn chiến dịch" })}
            </Modal.Title>
            <Modal.Body>
                <div className='row mb-8'>
                    {/* Search */}
                    <div className="col-6" style={{ height: "fit-content" }}>
                        <div className='d-flex align-items-center row'>
                            <div className='col-4 pr-0'>
                                <Select
                                    options={SEARCH_TYPE_OPTIONS_CAMPAIGN}
                                    value={SEARCH_TYPE_OPTIONS_CAMPAIGN.find(item => item.value == searchTypeFilter) || SEARCH_TYPE_OPTIONS_CAMPAIGN[0]}
                                    placeholder={formatMessage({ defaultMessage: "Chọn loại tìm kiếm" })}
                                    className='w-100 z-4 custom-select-campaign'
                                    onChange={(option) => {
                                        setSearchTypeFilter(option ? option.value : SEARCH_TYPE_OPTIONS_CAMPAIGN[0]?.value || '');
                                    }}
                                />
                            </div>
                            <div className='col-8 input-icon pl-0'>
                                <input
                                    type="text"
                                    className={`${styles['input-search-rule']} form-control`}
                                    placeholder={SEARCH_TYPE_OPTIONS_CAMPAIGN.find(item => item.value == searchTypeFilter)?.placeholder}
                                    onBlur={(e) => {
                                        setSearchQuery(e.target.value);
                                        setPage(1);
                                    }}
                                    value={searchInput}
                                    onChange={(e) => {
                                        setSearchInput(e.target.value);
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.keyCode == 13) {
                                            setSearchQuery(e.target.value);
                                            setPage(1);
                                        }
                                    }}
                                />
                                <span>
                                    <i className="flaticon2-search-1 icon-md ml-6"></i>
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className='col-3'>
                        <Select
                            options={statusOptions}
                            value={statusOptions.find(item => item.value == statusFilter) || statusOptions[0]}
                            placeholder={formatMessage({ defaultMessage: "Chọn trạng thái" })}
                            className="w-100 select-report-custom"
                            onChange={(option) => {
                                setStatusFilter(option ? option.value : '');
                                setPage(1);
                            }}
                        />
                    </div>
                    <div className='col-3'>
                        <Select
                            options={campaignTypeOptions}
                            className="w-100 select-report-custom"
                            style={{ borderRadius: 0 }}
                            value={campaignTypeOptions.find(item => item.value == campaignTypeFilter) || campaignTypeOptions[0]}
                            placeholder={formatMessage({ defaultMessage: 'Chọn loại chiến dịch' })}
                            onChange={(option) => {
                                setCampaignTypeFilter(option ? option.value : '');
                                setPage(1);
                            }}
                        />
                    </div>
                </div>

                <Table
                    className="upbase-table upbase-table--row-border upbase-table--outer-border"
                    columns={columns}
                    data={campaigns}
                    emptyText={
                        loadingCampaigns ? (
                            <div className='d-flex flex-column align-items-center justify-content-center my-10'>
                                <span className="spinner spinner-primary" />
                            </div>
                        ) : (
                            <div className='d-flex flex-column align-items-center justify-content-center my-10'>
                                <img src={toAbsoluteUrl("/media/empty.png")} alt='' width={80} />
                                <span className='mt-4'>
                                    {formatMessage({ defaultMessage: 'Chưa có thông tin danh sách chiến dịch' })}
                                </span>
                            </div>
                        )
                    }
                />
                <div className='d-flex align-items-center justify-content-between'>
                    <span className='d-flex align-items-center'>
                        <InfoOulineIcon />
                        <span className='ml-2' style={{ fontStyle: 'italic' }}>
                            {formatMessage({ defaultMessage: "Mỗi chiến dịch chỉ được áp dụng một quy tắc tại một thời điểm" })}
                        </span>
                    </span>
                    {(total > 0) && (
                        <SimplePagination
                            page={page}
                            totalPage={Math.ceil(total / DEFAULT_PAGE_SIZE)}
                            onPageChange={setPage}
                        />
                    )}
                </div>
            </Modal.Body>

            <Modal.Footer
                style={{
                    padding: '0 21px 16px 21px',
                    borderTop: 'none'
                }}
            >
                <button className='btn btn-secondary' onClick={() => {
                    // Không reset selectedCampaign khi đóng, để giữ lại khi mở lại
                    onHide()
                }}>
                    {formatMessage({ defaultMessage: "Đóng" })}
                </button>
                <button
                    className='btn btn-primary'
                    onClick={() => {
                        const campaignToConfirm = selectedCampaign || selectedCampaignProp;
                        if (campaignToConfirm && onConfirm) {
                            onConfirm(campaignToConfirm)
                        }
                        // Không reset selectedCampaign ở đây, để giữ lại khi mở lại
                        onHide()
                    }}
                    disabled={!selectedCampaign && !selectedCampaignProp}
                >
                    {formatMessage({ defaultMessage: "Xác nhận" })}
                </button>
            </Modal.Footer>
        </Modal>
    )
}

export { ModalSelectCampaign }