import React, { memo, Fragment, useLayoutEffect, useState, useMemo, useEffect } from 'react';
import { useSubheader } from '../../../../_metronic/layout';
import _ from 'lodash';
import { Helmet } from 'react-helmet-async';
import SVG from 'react-inlinesvg';
import { useIntl } from 'react-intl';
import { useLocation, useHistory } from 'react-router-dom';
import queryString from 'querystring';
import {
    Card,
    CardBody,
    CardHeader,
    InputVertical,
} from '../../../../_metronic/_partials/controls';
import { useMutation, useQuery } from '@apollo/client';
import query_vrTemplateReport from '../../../../graphql/query_vrTemplateReport';
import LoadingDialog from '../../FrameImage/LoadingDialog';
import { Field, Formik } from 'formik';
import * as Yup from 'yup';
import Select from "react-select";
import makeAnimated from 'react-select/animated';
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic';
import { Dropdown } from 'react-bootstrap';
import ModalUpdateFormula from './components/ModalUpdateFormula';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import mutate_vrUpsertConfigTemplateReport from '../../../../graphql/mutate_vrUpsertConfigTemplateReport';
import { useToasts } from 'react-toast-notifications';
import query_vrAllFieldReport from '../../../../graphql/query_vrAllFieldReport';
import ModalAddFormula from './components/ModalAddFormula';

const animatedComponents = makeAnimated();

export default memo(() => {
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { id, isCopy } = location.state;
    const [stores, setStores] = useState([])
    const [dataTable, setDataTable] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [showModalAdd, setShowModalAdd] = useState(false)
    const [isNew, setIsNew] = useState(false)
    const [optionFields, setOptionFields] = useState([])
    const [code, setCode] = useState(null)
    const [groupName, setGroupName] = useState(null)
    const {addToast} = useToasts()

    const { data, loading, error } = useQuery(query_vrTemplateReport, {
        variables: {
            id: +id,
        },
        fetchPolicy: 'cache-and-network',
        skip: !id,
    });

    const { data: dataStores, loading: loadingStores } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order',
            context_channel: 'order'
        },
        fetchPolicy: 'cache-and-network'
    });
    const {data: dataAllField, loading: loadingDataAllField} = useQuery(query_vrAllFieldReport, {
        fetchPolicy: 'cache-and-network'
    })

    const [vrUpsertConfigTemplateReport, {loading: loadingVrUpsertConfigTemplateReport}] = useMutation(mutate_vrUpsertConfigTemplateReport,{
        awaitRefetchQueries: true,
        refetchQueries: ['vrTemplateReport', 'vrGetAllTemplateReport']
    })


    useEffect(() => {
        let dataField = []
        if (!dataAllField?.vrAllFieldReport?.fields?.length) {
            dataField = []
        } else {
            dataField =  dataAllField?.vrAllFieldReport?.fields?.map(field => {
                return {
                    ...field,
                    value: field?.code,
                    label: field?.name,
                    type: field?.data_type == 'value' ? 'Giá trị' : 'Công thức',
                    format: field?.data_format == 'string' ? 'Chuỗi' : (field?.data_format == 'number' ? 'Số' : 'Phần trăm')
                }
            })
        }
        setOptionFields(dataField)
    }, [dataAllField])

    const replaceCodeWithName = (formula) => {
        if (!formula) return '';
        
        let newFormula = formula;
        optionFields?.forEach(field => {
            const regex = new RegExp(`\\{${field.value}\\}`, 'g'); // Tìm chính xác {field.value}
            newFormula = newFormula.replace(regex, `{${field.label}}`); // Thay thế bằng {field.label}
        });
        return newFormula;
    };
    useMemo(() => {
        if(!data?.vrTemplateReport?.template_export) return
        if(!data?.vrTemplateReport?.template_export?.config_column_exports?.length) {
            setDataTable([])
        } else {
            setDataTable(data?.vrTemplateReport?.template_export?.config_column_exports?.map(item => ({
                ...item,
                old_name: optionFields?.find(field => field?.code == item?.code)?.old_name
            })))
        }
        setStores(data?.vrTemplateReport?.template_export?.stores || [])
    }, [data, optionFields])

    const optionsStore = useMemo(() => {
        return dataStores?.sc_stores?.map(store => ({
            value: store?.id,
            label: store?.name,
            logo: dataStores?.op_connector_channels?.find(channel => channel?.code == store?.connector_channel_code)?.logo_asset_url,
            connector_channel_code: store?.connector_channel_code
        }));
    }, [dataStores]);
    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({
                    defaultMessage: 'Thiết lập cấu hình mẫu kế hoạch',
                }),
            },
        ]);
    }, []);

    const validationSchema = Yup.object().shape({
        name : Yup.string()
            .required(formatMessage({ defaultMessage: 'Vui lòng nhập tên mẫu báo cáo' }))
            .max(255, formatMessage({ defaultMessage: 'Tên mẫu báo cáo tối đa 255 ký tự' }))
            .test(
                'chua-ky-tu-space-o-dau-cuoi',
                formatMessage({ defaultMessage: 'Tên mẫu báo cáo không được chứa dấu cách ở đầu và cuối' }),
                (value, context) => {
                    if (!!value) {
                        return value.length == value.trim().length;
                    }
                    return false;
                },
            )
            .test(
                'chua-ky-tu-2space',
                formatMessage({ defaultMessage: 'Tên mẫu báo cáo không được chứa 2 dấu cách liên tiếp' }),
                (value, context) => {
                    if (!!value) {
                        return !(/\s\s+/g.test(value))
                    }
                    return false;
                },
            )
    });

    const initialValues = useMemo(() => {
        if (!data?.vrTemplateReport) return {}
        return {
            name: !isCopy ? data?.vrTemplateReport?.template_export?.name : `Sao chép ${data?.vrTemplateReport?.template_export?.name}`
        }
    }, [data, isCopy])

    const handleAddRow = (newData) => {
        const lastIndex = dataTable
          .map((item, index) => ({ group_name: item.group_name, index }))
          .filter((item) => item.group_name === newData.group_name)
          .map(item => item.index)
          .pop();
      
        let updatedTable = [...dataTable];
        if (lastIndex !== undefined) {
          updatedTable.splice(lastIndex + 1, 0, newData);
        } else {
          updatedTable.push(newData);
        }
        setDataTable(updatedTable);
    };

    return (
        <>
        {showModalAdd && <ModalAddFormula 
            show={showModalAdd} 
            isNew={isNew}
            code={code}
            onHide={() => {
                setShowModalAdd(false)
            }}
            dataTable={dataTable}
            onConfirm={(field) => {
                if (isNew) {
                    handleAddRow(field)
                } else {
                    let newDataTable = dataTable?.filter(item => item?.code != code)
                    const lastIndex = newDataTable
                        .map((item, index) => ({ group_name: item.group_name, index }))
                        .filter((item) => item.group_name === field.group_name)
                        .map(item => item.index)
                        .pop();
                    
                    let updatedTable = [...newDataTable];
                    if (lastIndex !== undefined) {
                        updatedTable.splice(lastIndex + 1, 0, field);
                    } else {
                        updatedTable.push(field);
                    }

                    setDataTable(updatedTable)
                    // const newDataTable = dataTable?.map(item => {
                    //     if (item?.code == field?.code) {
                    //         return field
                    //     }
                    //     return item
                    // })
                }
                setShowModalAdd(false)
            }}
        />}
        <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            enableReinitialize
            onSubmit={async(values) => {
                if(stores?.length == 0) {
                    addToast(formatMessage({defaultMessage: 'Vui lòng chọn tối thiểu 1 gian hàng'}), {appearance: 'error'})
                    return
                }
                let {data} = await vrUpsertConfigTemplateReport({
                    variables: {
                        id: !isCopy ? +id : null,
                        name: values?.name || '',
                        stores: stores?.map(store => +store),
                        column_config: dataTable?.map((item, index) => ({
                            calculation_formula: item?.calculation_formula,
                            code: item?.code,
                            name: item?.name,
                            data_type: item?.data_type,
                            data_format:item?.data_format,
                            group_name: item?.group_name,
                            position: index,
                            tooltip: item?.tooltip,
                            is_custom: item?.is_custom
                        }))
                    }
                })
                if (data?.vrUpsertConfigTemplateReport?.success) {
                    addToast('Cập nhật mẫu báo cáo kế hoạch và thực hiện thành công', {appearance: 'success'})
                    history.push('/report/managment?tab=config')
                } else {
                    addToast(data?.vrUpsertConfigTemplateReport?.message || 'Cập nhật mẫu báo cáo kế hoạch và thực hiện không thành công', {appearance: 'error'})
                }
            }}
        >
            {({
                handleSubmit,
                values,
                validateForm,
                setFieldValue,
                resetForm,
                errors,
                ...rest
            }) => {
                return <Fragment>
                    {showModal && <ModalUpdateFormula show={showModal} onHide={() => {
                        setShowModal(false)
                    }}
                    onSubmit={(field) => {
                        let newDataField = optionFields?.map(item => {
                            if(item?.code == field?.code) {
                                return {
                                    ...item,
                                    name: field?.name,
                                    label: field?.name,
                                }
                            }
                            return item
                        })
                        setOptionFields(newDataField)
                        if (isNew) {
                            handleAddRow(field)
                            setShowModal(false)
                        } else {
                            if(groupName != field?.group_name) {
                                let newDataTable = dataTable?.filter(item => item?.code != code)
                                const lastIndex = newDataTable
                                    .map((item, index) => ({ group_name: item.group_name, index }))
                                    .filter((item) => item.group_name === field.group_name)
                                    .map(item => item.index)
                                    .pop();
                                
                                let updatedTable = [...newDataTable];
                                if (lastIndex !== undefined) {
                                    updatedTable.splice(lastIndex + 1, 0, field);
                                } else {
                                    updatedTable.push(field);
                                }
                                setDataTable(updatedTable)
                            } else {
                                let newDataTable = dataTable?.map(item => {
                                    if(item?.code == code) {
                                        return {
                                            ...field,
                                            position: item?.position
                                        }
                                    }
                                    return item
                                })
                                setDataTable(newDataTable)
                            }
                            setShowModal(false)
                        }
                    }}
                    isNew={isNew}
                    dataTable={dataTable}
                    code={code}
                    />}
                    <LoadingDialog show={loading || loadingStores || loadingVrUpsertConfigTemplateReport} />
                    <Helmet
                        titleTemplate={`${formatMessage({
                            defaultMessage: 'Thiết lập cấu hình mẫu kế hoạch',
                        })} - UpS`}
                        defaultTitle={`${formatMessage({
                            defaultMessage: 'Thiết lập cấu hình mẫu kế hoạch',
                        })} - UpS`}
                    >
                        <meta
                            name="description"
                            content={`${formatMessage({
                                defaultMessage: 'Thiết lập cấu hình mẫu kế hoạch',
                            })} - UpS`}
                        />
                    </Helmet>
                    <Card>
                        <CardHeader>
                            <div className="d-flex align-items-center">
                                <strong style={{ fontSize: 16 }}>
                                    {formatMessage({
                                        defaultMessage: 'Thông tin mẫu báo cáo',
                                    })}
                                </strong>
                            </div>
                        </CardHeader>
                        <CardBody>
                            <div className="row mb-2 d-flex align-items-center">
                                <div className="col-2">
                                    {formatMessage({
                                        defaultMessage: 'Tên mẫu báo cáo',
                                    })}
                                </div>
                                <div className="col-4">
                                    <Field
                                        name={`name`}
                                        component={InputVertical}
                                        placeholder={formatMessage({
                                            defaultMessage: 'Nhập tên mẫu báo cáo',
                                        })}
                                        label={''}
                                        maxChar={255}
                                        maxLength={255}
                                        nameTxt={'--'}
                                        countChar
                                        required
                                        customFeedbackLabel={' '}
                                    />
                                </div>
                            </div>
                            <div className="row mb-2 d-flex align-items-center">
                                <div className="col-2">
                                    {formatMessage({
                                        defaultMessage: 'Gian hàng áp dụng',
                                    })}
                                </div>
                                <div className="col-4">
                                    <Select 
                                        options={optionsStore}
                                        className='w-100 custom-select-warehouse'
                                        placeholder={formatMessage({ defaultMessage: 'Chọn gian hàng' })}
                                        components={animatedComponents}
                                        isClearable
                                        isMulti
                                        value={optionsStore?.filter(store=> stores?.includes(store?.value))}
                                        isLoading={false}
                                        onChange={values => {
                                            if(values?.length) {
                                                setStores(values?.map(value => value?.value))
                                            } else {
                                                setStores([])
                                            }
                                        }}
                                        formatOptionLabel={(option, labelMeta) => {
                                            return <div className='d-flex align-items-center'>
                                                {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 8 }} />}
                                                <span>{option.label}</span>
                                            </div>
                                        }}
                                    />
                                </div>
                            </div>
                        </CardBody>
                    </Card>
                    <Card>
                        <CardHeader>
                            <div className="d-flex align-items-center">
                                <strong style={{ fontSize: 16 }}>
                                    {formatMessage({
                                        defaultMessage: 'Thiết lập cấu hình mẫu kế hoạch',
                                    })}
                                </strong>
                            </div>
                        </CardHeader>
                        <CardBody>
                            <p className='mb-4'>
                                {formatMessage({defaultMessage: 'Tổng chỉ số đang dùng:'})}
                                <strong className='ml-2'>{dataTable?.length || '--'}</strong>
                            </p>
                            <table className="table table-borderless table-vertical-center fixed">
                                <thead
                                    style={{
                                    borderBottom: '1px solid #F0F0F0',
                                    borderRight: '1px solid #d9d9d9',
                                    borderLeft: '1px solid #d9d9d9',
                                    background: "#F3F6F9",
                                    fontWeight: "bold",
                                    fontSize: "14px",
                                    position: 'sticky',
                                    top: 44,
                                    zIndex: 8
                                    }}
                                >
                                    <tr className="font-size-lg">
                                        <th style={{ fontSize: '14px', width: '15%' }} className="pl-6">{formatMessage({ defaultMessage: "Tên chỉ số" })}</th>
                                        <th style={{ fontSize: '14px', width: '10%' }} className="text-center">{formatMessage({ defaultMessage: "Danh mục" })}</th>
                                        <th style={{ fontSize: '14px', width: '10%' }} className="text-center">{formatMessage({ defaultMessage: "Định dạng" })}</th>
                                        <th style={{ fontSize: '14px', width: '10%'}} className="text-center">{formatMessage({ defaultMessage: "Cách ghi nhận" })}</th>
                                        <th style={{ fontSize: '14px', width: '10%'}} className="text-center">{formatMessage({ defaultMessage: "Code" })}</th>
                                        <th className="text-center" style={{ fontSize: '14px', width: '30%' }}>{formatMessage({ defaultMessage: "Công thức tính toán" })}</th>
                                        <th style={{ width: "10%", fontSize: '14px' }} className="text-center">{formatMessage({ defaultMessage: "Thao tác" })}</th>
                                        <th style={{ width: "5%", fontSize: '14px' }} className="text-center"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {!!dataTable?.length && dataTable?.map((column, index) => {
                                     const groupItems = dataTable?.filter(item => item?.group_name === column?.group_name);
                                     const itemIndex = groupItems?.findIndex(item => item?.code === column?.code);
                         
                                     const moveUp = () => {
                                         if (itemIndex > 0) {
                                             const newData = [...dataTable];
                                             const [movedItem] = newData.splice(index, 1);
                                             newData.splice(index - 1, 0, movedItem);
                                             setDataTable(newData);
                                         }
                                     };
                         
                                     const moveDown = () => {
                                         if (itemIndex < groupItems.length - 1) {
                                             const newData = [...dataTable];
                                             const [movedItem] = newData.splice(index, 1);
                                             newData.splice(index + 1, 0, movedItem);
                                             setDataTable(newData);
                                         }
                                     };
                                    return <tr key={index} className="borderRight" style={{ borderBottom: '0.5px solid #d9d9d9' }}>
                                        <td style={{ 
                                            borderLeft: '1px solid #d9d9d9', 
                                            whiteSpace: 'nowrap', 
                                            overflow: 'hidden', 
                                            textOverflow: 'ellipsis',
                                            maxWidth: '150px'
                                        }}>{column?.name}</td>
                                        <td style={{ 
                                            whiteSpace: 'nowrap', 
                                            overflow: 'hidden', 
                                            textOverflow: 'ellipsis',
                                            maxWidth: '150px'
                                        }}>{column?.group_name}</td>
                                        <td>{column?.data_format == 'string' ? 'Chuỗi' : (column?.data_format == 'number' ? 'Số' : 'Phần trăm')}</td>
                                        <td className='text-center'>{column?.data_type == 'value' ? formatMessage({defaultMessage: 'Giá trị'}) : formatMessage({defaultMessage: 'Công thức'})}</td>
                                        <td className='text-center'>{column?.code}</td>
                                        <td className='text-center'>{column?.calculation_formula ? replaceCodeWithName(column?.calculation_formula) : ''}</td>
                                        <td className="text-center">
                                            <Dropdown drop='down'>
                                                <Dropdown.Toggle className='btn-outline-secondary'>
                                                    {formatMessage({ defaultMessage: `Chọn` })}
                                                </Dropdown.Toggle>
                                                <Dropdown.Menu style={{ zIndex: 99 }}>
                                                    <Dropdown.Item
                                                        className="mb-1 d-flex"
                                                        onClick={() => {
                                                            setIsNew(false)
                                                            setCode(column?.code)
                                                            setGroupName(column?.group_name)
                                                            if (column?.is_custom) {
                                                                setShowModalAdd(true)
                                                            } else {
                                                                setShowModal(true)
                                                            }
                                                        }} >
                                                        {formatMessage({ defaultMessage: `Chỉnh sửa` })}
                                                    </Dropdown.Item>
                                                    <Dropdown.Item
                                                        className="mb-1 d-flex"
                                                        onClick={() => {
                                                            const newDataTable = dataTable?.filter(item => item?.code != column?.code)
                                                            setDataTable(newDataTable)
                                                        }}>
                                                        {formatMessage({ defaultMessage: `Loại bỏ` })}
                                                    </Dropdown.Item>
                                                </Dropdown.Menu>
                                            </Dropdown>
                                        </td>
                                        <td>
                                            <div className='d-flex align-item-center justify-content-center' style={{gap: 4}}>
                                                {itemIndex > 0 && groupItems?.length != 1 && (
                                                    <button
                                                        className="btn btn-outline-primary p-2"
                                                        onClick={moveUp}
                                                    >
                                                        <span className="svg-icon mr-0">
                                                            <SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Up-2.svg")}></SVG>
                                                        </span>{" "}
                                                    </button>
                                                )}
                                                {itemIndex < groupItems.length - 1 && groupItems?.length != 1 && (
                                                    <button
                                                        className="btn btn-outline-primary p-2"
                                                        onClick={moveDown}
                                                    >
                                                        <span className="svg-icon mr-0">
                                                            <SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")}></SVG>
                                                        </span>
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                    }
                                    )}
                                </tbody>
                            </table>
                            <div className='d-flex justify-content-start align-items-center mb-4'>
                                <button className={`btn btn-outline-primary mr-4`} onClick={() => {
                                    setShowModal(true)
                                    setIsNew(true)
                                }}>{formatMessage({defaultMessage: '+ Thêm chỉ số gốc'})}</button>
                                {/* <button
                                    className={`btn btn-outline-primary`}
                                    onClick={() => {
                                        setShowModalAdd(true)
                                        setIsNew(true)
                                    }}
                                >
                                        {formatMessage({ defaultMessage: '+ Thêm mới chỉ số công thức' })}
                                </button> */}
                            </div>
                            
                        </CardBody>
                    </Card>
                    <div className="form-group mb-0 d-flex justify-content-end">
                        <button
                            className="btn btn-light btn-elevate mr-6"
                            style={{ width: 120 }}
                            onClick={() => {
                                history.push('/report/managment?tab=config')
                            }}
                        >
                            <span className="font-weight-boldest">{formatMessage({ defaultMessage: "Hủy bỏ" })}</span>
                        </button>
                        <button
                            className={`btn btn-primary font-weight-bold`}
                            style={{ width: 120 }}
                            onClick={handleSubmit}
                            type='submit'
                        >
                            <span className="font-weight-boldest">
                                {formatMessage({ defaultMessage: 'Lưu lại' })}
                            </span>
                        </button>
                    </div>
                </Fragment>
            }}
        </Formik>
        </>
    );
});
