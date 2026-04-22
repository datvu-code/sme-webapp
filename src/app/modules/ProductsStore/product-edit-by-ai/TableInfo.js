import React from 'react'
import { useIntl } from 'react-intl'
import { AISuggestionMulti2 } from '../../../../components/AISuggestionMulti2'
import InfoProduct from '../../../../components/InfoProduct'
import { Form } from 'react-bootstrap'
import { DESCRIPTION, DESCRIPTION_EXTEND, DESCRIPTION_HTML, DESCRIPTION_SHORT } from '../constant';
import { Field, useFormikContext } from 'formik'
import Table from 'rc-table'
import { TextEditorTiktok } from '../../../../_metronic/_partials/controls/forms/TextEditorTiktok'
const error_styles = { fontSize: 12, fontStyle: "italic", color: "red" }
const TableInfo = ({ products, channel }) => {
    const { formatMessage } = useIntl()
    const { values, setValues, errors } = useFormikContext()
    return (
        <Table
            className="upbase-table"
            emptyText={formatMessage({ defaultMessage: "Không có sản phẩm" })}
            columns={[
                {
                    title: <div className='d-flex align-items-center'>
                        {formatMessage({ defaultMessage: 'Tên sản phẩm' })}
                        <AISuggestionMulti2
                            products={products}
                            setValue={(val) => {
                                const _values = { ...values }
                                products.forEach((p, idx) => {
                                    const id = p?.raw?.id;
                                    if (id in val) _values[`name_${idx}`] = val[id]
                                })
                                setValues(_values)
                            }}
                            values={values}
                            type='title'
                            key_value={['name']}
                        />
                    </div>,
                    dataIndex: 'info',
                    key: 'info',
                    align: 'left',
                    width: 400,
                    fixed: 'left',
                    render: (_item, record, index) => {
                        return <div className="d-flex w-100">
                            <img src={record?.assetUrl} style={{ width: 80, height: 80, cursor: 'pointer', flex: "none" }} />
                            <div className='w-100 ml-2'>
                                {!!errors?.[`name_${index}`] && <div style={error_styles}>{errors?.[`name_${index}`]}</div>}
                                <InfoProduct
                                    short={true}
                                    sku={record?.raw?.sku}
                                    productOrder={true}
                                    name={values?.[`name_${index}`]}
                                />
                                <div className="d-flex align-items-center">
                                    <img src={record?.channel?.logo || ''} style={{ width: 15, height: 15 }} />
                                    <span className="pl-2">{record?.channel?.label || ''}</span>
                                </div>
                            </div>
                        </div>
                    }
                },
                ...(['shopee'].includes(channel) ? [{
                    title: <div className='d-flex align-items-center'>
                        {formatMessage({ defaultMessage: 'Mô tả' })}
                        <AISuggestionMulti2
                            products={products.filter(p => p?._special_type != 1)}
                            setValue={(val) => {
                                const _values = { ...values }
                                products.forEach((p, idx) => {
                                    const id = p?.raw?.id;
                                    if (id in val) _values[`${DESCRIPTION}_${idx}`] = val[id]
                                })
                                setValues(_values)
                            }}
                            values={values}
                            type='description'
                            key_value={[DESCRIPTION]}
                        />
                    </div>,
                    dataIndex: 'des1',
                    key: 'des1',
                    align: 'left',
                    width: 450,
                    render: (value, record, index) => {
                        return <>
                            <Form.Control
                                as="textarea"
                                placeholder=""
                                value={values?.[`${DESCRIPTION}_${index}`] || ''}
                                style={{ height: '200px', background: "#fff" }}
                                disabled
                            />
                            {!!errors?.[`${DESCRIPTION}_${index}`] && <div style={error_styles}>{errors?.[`${DESCRIPTION}_${index}`]}</div>}
                        </>
                    }
                },
                    // {
                    //     title: <div className='d-flex align-items-center'>
                    //         {formatMessage({ defaultMessage: 'Mô tả mở rộng' })}
                    //         <AISuggestionMulti2
                    //             products={products.filter(p => p?._special_type == 1)}
                    //             setValue={(val) => {
                    //                 const _values = { ...values }
                    //                 products.forEach((p, idx) => {
                    //                     const id = p?.raw?.id;
                    //                     if (id in val) _values[`${DESCRIPTION_EXTEND}_${idx}`] = val[id]
                    //                 })
                    //                 setValues(_values)
                    //             }}
                    //             values={values}
                    //             type='description'
                    //             key_value={[DESCRIPTION_EXTEND]}
                    //         />
                    //     </div>,
                    //     dataIndex: 'des4',
                    //     key: 'des3',
                    //     align: 'left',
                    //     width: 450,
                    //     render: (value, record, index) => {
                    //         if (record?.raw?._special_type == 1)
                    //             return <>
                    //                 <Form.Control
                    //                     as="textarea"
                    //                     placeholder=""
                    //                     value={values?.[`${DESCRIPTION_EXTEND}_${index}`] || ''}
                    //                     style={{ height: '200px', background: "#fff" }}
                    //                     disabled
                    //                 />
                    //                 {!!errors?.[`${DESCRIPTION_EXTEND}_${index}`] && <div style={error_styles}>{errors?.[`${DESCRIPTION_EXTEND}_${index}`]}</div>}
                    //             </>
                    //     }
                    // }
                ] : []),
                ...(['tiki', 'tiktok', 'lazada', 'upbase', 'haravan'].includes(channel) ? [{
                    title: <div className='d-flex align-items-center'>
                        {formatMessage({ defaultMessage: 'Mô tả dạng HTML' })}
                        <AISuggestionMulti2
                            products={products}
                            setValue={(val) => {
                                const _values = { ...values }
                                products.forEach((p, idx) => {
                                    const id = p?.raw?.id;
                                    if (id in val) _values[`${DESCRIPTION_HTML}_${idx}`] = val[id]
                                })
                                setValues(_values)
                            }}
                            values={values}
                            type='description'
                            key_value={[DESCRIPTION_HTML]}
                        />
                    </div>
                    ,
                    dataIndex: 'des2',
                    key: 'des2',
                    align: 'left',
                    width: 450,
                    render: (value, record, index) => {
                        return <>
                            {/* <Field
                                name={`${DESCRIPTION_HTML}_${index}`}
                                component={TextEditorTiktok}
                                placeholder={''}
                                label={''}
                                required={true}
                                customFeedbackLabel={' '}
                                cols={['', 'col-12']}
                            // onErrorUpload={setErrorVideo}
                            // countChar
                            // maxChar={'10,000'}
                            // onBlur={() => {
                            //     setFieldValue(_key_change_description, true)
                            // }}
                            /> */}
                            <Form.Control
                                as="textarea"
                                placeholder=""
                                value={values?.[`${DESCRIPTION_HTML}_${index}`] || ''}
                                style={{ height: '200px', background: "#fff" }}
                                disabled
                            />
                            {!!errors?.[`${DESCRIPTION_HTML}_${index}`] && <div style={error_styles}>{errors?.[`${DESCRIPTION_HTML}_${index}`]}</div>}
                        </>
                    }
                }] : []),
                ...(['lazada'].includes(channel) ? [{
                    title: <div className='d-flex align-items-center'>
                        {formatMessage({ defaultMessage: 'Mô tả ngắn' })}
                        <AISuggestionMulti2
                            products={products}
                            setValue={(val) => {
                                const _values = { ...values }
                                products.forEach((p, idx) => {
                                    const id = p?.raw?.id;
                                    if (id in val) _values[`${DESCRIPTION_SHORT}_${idx}`] = val[id]
                                })
                                setValues(_values)
                            }}
                            values={values}
                            type='description'
                            key_value={[DESCRIPTION_SHORT]}
                        />
                    </div>,
                    dataIndex: 'des3',
                    key: 'des3',
                    align: 'left',
                    width: 450,
                    render: (value, record, index) => {
                        return <>
                            <Form.Control
                                as="textarea"
                                placeholder=""
                                value={values?.[`${DESCRIPTION_SHORT}_${index}`] || ''}
                                style={{ height: '200px', background: "#fff" }}
                                disabled
                            />
                            {!!errors?.[`${DESCRIPTION_SHORT}_${index}`] && <div style={error_styles}>{errors?.[`${DESCRIPTION_SHORT}_${index}`]}</div>}
                        </>
                    }
                }] : [])
            ]}
            data={products || []}
            tableLayout="auto"
            sticky={{ offsetHeader: 0 }}
        />
    )
}

export default TableInfo