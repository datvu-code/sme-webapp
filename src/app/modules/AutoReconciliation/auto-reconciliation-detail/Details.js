import React, { useMemo, useState, useEffect } from 'react'
import Select from "react-select";
import queryString from "querystring";
import { useHistory, useLocation, useParams } from "react-router-dom";
import { useIntl } from 'react-intl';
import { CIRCLE_CHECK_SVG, RESULT_RECONCILIATION, TRIANGLE_ALERT_SVG, BOX_OVERVIEW, OPTION_SEARCH } from '../AutoReconciliationHelper';
import _ from 'lodash';
import { Card, CardBody } from '../../../../_metronic/_partials/controls';
import mutate_verify_report_export from '../../../../graphql/mutate_verify_report_export';
import { saveAs } from 'file-saver';
import { useToasts } from 'react-toast-notifications';
import RcTable from 'rc-table';
import Pagination from '../../../../components/Pagination';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import query_verify_public_verify_report_detail from '../../../../graphql/query_verify_public_verify_report_detail';
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic';
import query_sme_catalog_stores from '../../../../graphql/query_sme_catalog_stores';
import { useMutation, useQuery } from '@apollo/client';
import query_verify_public_verify_report_objects from '../../../../graphql/query_verify_public_verify_report_objects';
import { useSubheader } from '../../../../_metronic/layout';
import LoadingDialog from '../../Products/product-edit/LoadingDialog';
import dayjs from 'dayjs';
import { Dropdown, OverlayTrigger, Tooltip } from "react-bootstrap";
import { Helmet } from 'react-helmet';
import mutate_vrRetryVerifyObject from '../../../../graphql/mutate_vrRetryVerifyObject';
import ModalUpdateREsultVerify from './ModalUpdateResultVerify';
import mutate_vrUpdateResultVerifyObject from '../../../../graphql/mutate_vrUpdateResultVerifyObject';

const Details = () => {
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { id } = useParams()
    const { formatMessage } = useIntl();
    const [search, setSearch] = useState("");
    const [searchType, setSearchType] = useState(params?.search_type || 2);
    const [isCopiedOrder, setIsCopiedOrder] = useState(false);
    const [isCopiedBill, setIsCopiedBill] = useState(false);
    const [showRetryUpdate, setShowRetryUpdate] = useState({show: false, report_object_id: null});
    const {addToast} = useToasts()

    const { setBreadcrumbs } = useSubheader();

    const [verifyExport, {loading: loadingVerifyExport}] = useMutation(mutate_verify_report_export)

    useEffect(() => {
        if(params?.q) {
            setSearch(params?.q)
        }
    }, [params?.q])
    const page = useMemo(() => {
        try {
            let _page = Number(params.page);
            if (!Number.isNaN(_page)) {
                return Math.max(1, _page)
            } else {
                return 1
            }
        } catch (error) {
            return 1;
        }
        }, [params.page]);

    const limit = useMemo(() => {
        try {
            let _value = Number(params.limit)
            if (!Number.isNaN(_value)) {
                return Math.max(25, _value)
            } else {
                return 25
            }
        } catch (error) {
            return 25
        }
        }, [params.limit]);

    const search_keyword = useMemo(() => {
        if (params?.q) {
            return params?.q
        }
        return ''
    }, [params?.q])

    const result = useMemo(() => {
        if(params?.result == 0 || !!params?.result) {
            return +params?.result
        }
        return null
    }, [params?.result])

    const search_input = useMemo(() => {
        if(params?.search_type) {
            return OPTION_SEARCH?.find(item => item?.value == params?.search_type)?.search_input
        }
        return 'order_code'
    }, [optionsSearch, params?.search_type])

    const whereCondition = useMemo(() => {
        return {
            page,
            per_page: limit,
            result,
            search_keyword,
            search_input
        }
    }, [page, limit, result, search_keyword, search_input])

    const { data: dataStore, loading: loadingGetStore } = useQuery(query_sc_stores_basic, {
      variables: {
          context: 'order'
      },
      fetchPolicy: "cache-and-network",
    });

    const [vrRetryVerifyObject, {loading: loadingVrRetryVerifyObject}] = useMutation(mutate_vrRetryVerifyObject, {
        awaitRefetchQueries: true,
        refetchQueries: ['verify_public_verify_report_detail', 'verify_public_verify_report_objects']
    })

    const [vrUpdateResultVerifyObject, {loading: loadingVrUpdateResultVerifyObject}] = useMutation(mutate_vrUpdateResultVerifyObject, {
        awaitRefetchQueries: true,
        refetchQueries: ['verify_public_verify_report_detail', 'verify_public_verify_report_objects']
    })

    const {data: reportDetailData, loading: loadingReportDetailData} = useQuery(query_verify_public_verify_report_detail, {
      variables: {
        id: +id
      },
      fetchPolicy: 'network-only'
    })

    const {data: dataVerifyTable, loading: loadingDataVerifyTable} = useQuery(query_verify_public_verify_report_objects, {
        variables: {
            verify_report_id: +id,
            search: {
                ...whereCondition,
                search_object: reportDetailData?.verify_public_verify_report_detail?.verify_object
            },
        },
        skip: !reportDetailData?.verify_public_verify_report_detail
    })

    const {data: dataDisable, loading: loadingDataDisable} = useQuery(query_verify_public_verify_report_objects, {
        variables: {
            verify_report_id: +id,
            search: {
                search_object: reportDetailData?.verify_public_verify_report_detail?.verify_object,
                page: 1,
                per_page: limit,
            },
        },
        skip: !reportDetailData?.verify_public_verify_report_detail
    })

    const title = useMemo(() => {
        if(['inbound']?.includes(reportDetailData?.verify_public_verify_report_detail?.verify_object)) {
            return {
                value: 2,
                name: 'Nhập kho'
            }
        }
        if(['outbound']?.includes(reportDetailData?.verify_public_verify_report_detail?.verify_object)) {
            return {
                value: 2,
                name: 'Xuất kho'
            }
        }
        if(['return_order', 'cancel_order']?.includes(reportDetailData?.verify_public_verify_report_detail?.verify_object)) {
            return {
                value: 4,
                name: 'Trả lại hàng bán'
            }
        }
        return BOX_OVERVIEW?.find(item => item?.code == reportDetailData?.verify_public_verify_report_detail?.verify_object)},
        [BOX_OVERVIEW, reportDetailData]
    )
    useEffect(() => { 
        setBreadcrumbs([{ title: title?.name }, {title: dayjs(params?.created_at*1000)?.format('DD/MM/YYYY')}]) 
    }, [title, params?.created_at]);

    const stores = useMemo(() => {
      const channels = dataStore?.op_connector_channels ?? {}
  
      return dataStore?.sc_stores?.map(store => {
        const channel = channels?.find(cn => cn?.code == store?.connector_channel_code)
        return {
          ...store, 
          logoChannel: channel?.logo_asset_url
        }
      })
  }, [dataStore])

    const currentStore = useMemo(() => {
      const store = stores?.find(item => item?.id == reportDetailData?.verify_public_verify_report_detail?.store_id)
      return store
    }, [stores, reportDetailData])

    const optionsSearch = useMemo(() => {
        if(['return_order', 'finance_order'].includes(reportDetailData?.verify_public_verify_report_detail?.verify_object)) {
            return OPTION_SEARCH?.filter(item => item?.search_input != 'warehouse_bill_code')
        } else if(['inbound', 'outbound'].includes(reportDetailData?.verify_public_verify_report_detail?.verify_object)) {
            return OPTION_SEARCH?.filter(item => item.search_input != 'finance_order_code')
        }
        return OPTION_SEARCH?.filter(item => item?.search_input == 'order_code')
    }, [reportDetailData])

    const placeholderInput = useMemo(() => {
        return `Tìm ${optionsSearch.find(option => option.value == (params?.search_type || 2))?.label.toLowerCase()}`
    }, [params.search_type, optionsSearch])

    const onCopyToClipBoardOrder = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopiedOrder(true);
        setTimeout(() => {
          setIsCopiedOrder(false);
        }, 1500);
    };

    const onCopyToClipBoardBill = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopiedBill(true);
        setTimeout(() => {
          setIsCopiedBill(false);
        }, 1500);
    };

    const columns = useMemo(() => {
        return [
            {
                title: formatMessage({ defaultMessage: 'Mã đơn hàng' }),
                align: 'center',
                width: '20%',
                render: (record, item) => {
                    return (
                        <div className='d-flex justify-content-between'>
                            <div>
                                {record?.source_ref_info}
                                <OverlayTrigger
                                    overlay={
                                        <Tooltip title="#1234443241434" style={{ color: "red" }}>
                                        {isCopiedOrder ? `Copied!` : `Copy to clipboard`}
                                        </Tooltip>
                                    }
                                    >
                                    <span
                                        onClick={() => onCopyToClipBoardOrder(record?.source_ref_info)}
                                        style={{ cursor: "pointer" }}
                                        className="ml-2"
                                    >
                                        <i style={{ fontSize: 12 }} className="far fa-copy text-info"></i>
                                    </span>
                                </OverlayTrigger>
                                
                            </div>
                            {!!record?.note && <span className='cursor-pointer' onClick={() => {
                                setShowRetryUpdate({
                                    show: true,
                                    report_object_id: item?.id,
                                    result: item?.result,
                                    note: item?.note
                                })
                            }}>
                                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M11 11.9167V15.5833M9.16671 13.75H12.8334M6.41671 19.25C5.93048 19.25 5.46416 19.0568 5.12034 18.713C4.77653 18.3692 4.58337 17.9029 4.58337 17.4167V2.75H12.8334L17.4167 7.33333V17.4167C17.4167 17.9029 17.2236 18.3692 16.8797 18.713C16.5359 19.0568 16.0696 19.25 15.5834 19.25H6.41671Z" stroke="#FF5629" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/>
                                    <path d="M11.9167 2.75V8.25H17.4167" stroke="#FF5629" stroke-width="1.66667" stroke-linejoin="round"/>
                                </svg>    
                            </span>}
                        </div>
                    )
                }
            },
            (['inbound', 'outbound'].includes(reportDetailData?.verify_public_verify_report_detail?.verify_object) && {
                title: formatMessage({ defaultMessage: 'Mã phiếu' }),
                align: 'center',
                width: '20%',
                render: (record, item) => {
                    return (
                        <div>
                            {record?.target_ref_info}
                            <OverlayTrigger
                                overlay={
                                    <Tooltip title="#1234443241434" style={{ color: "red" }}>
                                    {isCopiedBill ? `Copied!` : `Copy to clipboard`}
                                    </Tooltip>
                                }
                                >
                                <span
                                    onClick={() => onCopyToClipBoardBill(record?.target_ref_info)}
                                    style={{ cursor: "pointer" }}
                                    className="ml-2"
                                >
                                    <i style={{ fontSize: 12 }} className="far fa-copy text-info"></i>
                                </span>
                            </OverlayTrigger>
                        </div>
                    )
                }
            }),
            (['return_order', 'finance_order', 'cancel_order'].includes(reportDetailData?.verify_public_verify_report_detail?.verify_object) && {
                title: formatMessage({ defaultMessage: 'Số chứng từ' }),
                align: 'center',
                width: '20%',
                render: (record, item) => {
                    return (
                        <div>
                            {record?.target_ref_info}
                        </div>
                    )
                }
            }),
            {
                title: formatMessage({ defaultMessage: 'Gian hàng' }),
                align: 'center',
                width: '15%',
                render: (record, item) => {
                    const store = stores?.find(item => item?.id == record?.store_id)
                    return (
                        <div>
                            {!!store?.logoChannel && <img src={store?.logoChannel} style={{ width: 15, height: 15, marginRight: 4 }} alt=""/>}
                            {store?.name}
                        </div>
                    )
                }
            },
        {
            title: formatMessage({ defaultMessage: 'Kết quả đối soát' }),
            align: 'center',
            width: '15%',
            render: (record, item) => {
                return (
                    <div>
                     {record?.result == 1 ? CIRCLE_CHECK_SVG :TRIANGLE_ALERT_SVG}
                    </div>
                )
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Lỗi' }),
            align: 'center',
            width: '20%',
            render: (record, item) => {
                return (
                    <div>
                        {record?.result_error_message}
                    </div>
                )
            }
        },
        (['return_order', 'finance_order', 'cancel_order'].includes(reportDetailData?.verify_public_verify_report_detail?.verify_object) && {
            title: formatMessage({ defaultMessage: 'Thao tác' }),
            align: 'center',
            width: '10%',
            render: (record, item) => {
                return (
                    <div>
                        <Dropdown drop='down' >
                            <Dropdown.Toggle className='btn-outline-primary' >
                                {formatMessage({ defaultMessage: 'Chọn' })}
                            </Dropdown.Toggle>

                            <Dropdown.Menu>
                                <Dropdown.Item className="mb-1 d-flex" onClick={async () => {
                                    let {data} = await vrRetryVerifyObject({
                                        variables: {
                                            verify_report_object_ids: item?.id
                                        }
                                    })
                                    if(data?.vrRetryVerifyObject?.success) {
                                        addToast('Chạy lại đối soát thành công', {appearance: 'success'})
                                    } else {
                                        addToast(data?.vrRetryVerifyObject?.message || 'Chạy lại đối soát không thành công', {appearance: 'error'})
                                    }
                                }}>{formatMessage({ defaultMessage: 'Chạy lại đối soát' })}</Dropdown.Item>
                                <Dropdown.Item className="mb-1 d-flex" 
                                onClick={() => {
                                    setShowRetryUpdate({
                                        show: true,
                                        note: item?.note,
                                        result: item?.result,
                                        report_object_id: item?.id
                                    })
                                }}>{formatMessage({ defaultMessage: 'Cập nhật tình trạng đối soát' })}</Dropdown.Item>
                            </Dropdown.Menu>
                        </Dropdown>
                    </div>
                )
            }
        })
    ]
    }, [stores, reportDetailData, params?.type_order, isCopiedOrder, isCopiedBill])
    const totalRecord = dataVerifyTable?.verify_public_verify_report_objects?.total
    const totalPage = Math.ceil(totalRecord / limit)
  return (
    <>
        <Helmet
            titleTemplate={formatMessage({ defaultMessage: `Đối soát dữ liệu tự động {key}` },{ key: " - UpS" })} 
            defaultTitle={formatMessage({ defaultMessage: `Đối soát dữ liệu tự động {key}` }, { key: " - UpS" })}>
            <meta name="description" content={formatMessage({ defaultMessage: `Đối soát dữ liệu tự động {key}` }, { key: " - UpS" })}/>
        </Helmet>
    <Card>
    {showRetryUpdate?.show && <ModalUpdateREsultVerify
        detail={{
            result: (!!showRetryUpdate?.result || showRetryUpdate?.result == 0) ? showRetryUpdate?.result : 1,
            note: showRetryUpdate?.note|| ''
        }}
        onHide={() => {
            setShowRetryUpdate({show: false, report_object_id: null})
        }}
        onConfirm={async (values) => {
            const {data} = await vrUpdateResultVerifyObject({
                variables: {
                    note: values?.note || '',
                    result: values?.typeResult || 0,
                    verify_object_id: showRetryUpdate?.report_object_id
                }
            })
            if(data?.vrUpdateResultVerifyObject?.success) {
                addToast('Cập nhật tình trạng đối soát thành công', {appearance: 'success'})
            } else {
                addToast(data?.vrUpdateResultVerifyObject?.message || 'Cập nhật tình trạng đối soát không thành công', {appearance: 'error'})
            }
            setShowRetryUpdate({show: false, report_object_id: null})
        }}
    />
    }
    <LoadingDialog show={loadingDataDisable || loadingVerifyExport || loadingDataVerifyTable || loadingReportDetailData || loadingGetStore || loadingVrRetryVerifyObject || loadingVrUpdateResultVerifyObject} />
    <CardBody>
    <div className="mb-3">
        <div className="form-group row my-4">
            <div className="col-2 pr-0" style={{ zIndex: 76 }}>
              <Select
                options={optionsSearch}
                className="w-100 custom-select-order"
                style={{ borderRadius: 0 }}
                value={optionsSearch.find((_op) => _op.value == searchType)}
                onChange={(value) => {
                  setSearchType(value);
                  if (!!value) {
                    history.push(`${location.pathname}?${queryString.stringify({...params, page: 1, search_type: value.value,})}`);
                  } else {
                    history.push(`${location.pathname}?${queryString.stringify({ ...params,page: 1, search_type: undefined,})}`);
                  }
                }}
                formatOptionLabel={(option, labelMeta) => {
                  return <div>{option.label}</div>;
                }}
              />
            </div>
            <div className="col-3 input-icon pl-0" style={{ height: "fit-content" }}>
              <input
                type="text"
                className="form-control"
                placeholder={placeholderInput}
                style={{ height: 37, borderRadius: 0, paddingLeft: "50px" }}
                onBlur={(e) => {
                  history.push(`${location.pathname}?${queryString.stringify({...params, page: 1, q: e.target.value })}`);
                }}
                value={search || ""}
                onChange={(e) => {
                  setSearch(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.keyCode == 13) {
                    history.push(`${location.pathname}?${queryString.stringify({ ...params, page: 1,q: e.target.value, })}`);
                  }
                }}
              />
              <span><i className="flaticon2-search-1 icon-md ml-6"></i></span>
            </div>

            <div className='col-2'>
              <Select
                placeholder={formatMessage({ defaultMessage: "Kết quả đối soát" })}
                isClearable={true}
                className="w-100 custom-select-warehouse-sme"
                value={_.find(RESULT_RECONCILIATION,(_item) => _item?.value == params?.result) || null}
                options={RESULT_RECONCILIATION}
                onChange={(values) => {
                  if (!values) {
                    history.push(`${location.pathname}?${queryString.stringify(_.omit({...params},["result"]))}`);
                    return;
                  }
                  history.push(`${location.pathname}?${queryString.stringify({...params, page: 1, result: values.value})}`);
                }}
              />
            </div>
            <div className="col-3"></div>
            {['cancel_order', 'return_order', 'finance_order'].includes(reportDetailData?.verify_public_verify_report_detail?.verify_object) && <div className="col-2 d-flex justify-content-end">
                <button className='btn-primary btn'
                disabled={!dataDisable?.verify_public_verify_report_objects?.verify_objects?.length}
                onClick={async () => {
                    let {data} = await verifyExport({
                        variables: {
                            verify_object: reportDetailData?.verify_public_verify_report_detail?.verify_object,
                            verify_report_id: reportDetailData?.verify_public_verify_report_detail?.id,
                            store_id: [reportDetailData?.verify_public_verify_report_detail?.store_id]
                        }
                    })
                    if(data?.verify_report_export?.success) {
                        saveAs(data?.verify_report_export?.link, `Xuatdoisoatbanhang_${dayjs(reportDetailData?.verify_public_verify_report_detail?.verify_date)?.format('DD/MM/YYYY')}`)
                    } else {
                        addToast(formatMessage({defaultMessage: 'Xuất file thất bại'}), {appearance: 'error'})
                    }
                }}>Xuất file</button>
            </div>}
        </div>
        <div className="row my-4 col-12">
            <div className="col-2 d-flex">
                <span>{formatMessage({defaultMessage: 'Tên gian hàng'})}: </span>
                <span className="ml-2">
                    {!!currentStore?.logoChannel && <img src={currentStore?.logoChannel} style={{ width: 15, height: 15, marginRight: 4 }} alt=""/>}
                    {currentStore?.name}
                </span>
            </div>
            <div className="col-2 d-flex">
                <span>{formatMessage({defaultMessage: 'Tổng đơn hàng đối soát'})}: </span>
                <span className="ml-2">{dataVerifyTable?.verify_public_verify_report_objects?.total_process || 0}</span>
            </div>
            <div className="col-2 d-flex">
                <span >{formatMessage({defaultMessage: 'Đơn hàng chính xác'})}: </span>
                <span style={{color: '#00DB6D'}} className="ml-2">{dataVerifyTable?.verify_public_verify_report_objects?.total_passed || 0}</span>
            </div>
            <div className="col-2 d-flex">
                <span>{formatMessage({defaultMessage: 'Đơn hàng lỗi'})}: </span>
                <span style={{color: '#FF0000'}} className="ml-2">{dataVerifyTable?.verify_public_verify_report_objects?.total_failed || 0}</span>
            </div>
        </div>
    </div>

    <RcTable
        style={false ? { opacity: 0.4 } : {}}
        className="upbase-table"
        columns={columns}
        data={dataVerifyTable?.verify_public_verify_report_objects?.verify_objects}
        emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
            <img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
            <span className='mt-4'>{formatMessage({ defaultMessage: 'Không có dữ liệu' })}</span>
        </div>}
        tableLayout="auto"
        sticky={{ offsetHeader: 43 }}
    />
    <Pagination
        page={page}
        totalPage={totalPage}
        loading={loadingDataVerifyTable}
        limit={limit}
        totalRecord={totalRecord}
        count={dataVerifyTable?.verify_public_verify_report_objects?.verify_objects?.length}
        basePath={`/auto-reconciliation/${id}`}
        emptyTitle={formatMessage({ defaultMessage: 'Không tìm thấy dữ liệu phù hợp' })}
    />
    </CardBody>
    </Card>
  </>
  )
}

export default Details