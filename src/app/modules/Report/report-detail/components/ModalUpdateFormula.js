import React, { memo, useMemo, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import Select from "react-select";
import makeAnimated from 'react-select/animated';
import query_vrAllFieldReport from '../../../../../graphql/query_vrAllFieldReport';
import { useQuery } from '@apollo/client';
import { useToasts } from 'react-toast-notifications';
import CreatableSelect from 'react-select/creatable';
import query_vrAllGroupFieldReport from '../../../../../graphql/query_vrAllGroupFieldReport';
import { TooltipWrapper } from '../../../Finance/payment-reconciliation/common/TooltipWrapper';
import { Field, Formik } from 'formik';
import * as Yup from 'yup'
import { InputVertical } from '../../../../../_metronic/_partials/controls';

const animatedComponents = makeAnimated();

const validateFormula = (formula) => {
    // Xóa khoảng trắng để dễ kiểm tra
    const cleanedFormula = formula.replace(/\s+/g, '');

    // 1. Kiểm tra dấu ngoặc đơn cân bằng
    let balance = 0;
    for (let char of cleanedFormula) {
        if (char === '(') balance++;
        if (char === ')') balance--;
        if (balance < 0) return false; // Có ngoặc đóng trước ngoặc mở
    }
    if (balance !== 0) return false; // Số ngoặc đóng và mở không bằng nhau

    // 2. Kiểm tra hai phép toán liên tiếp hoặc ký tự không hợp lệ
    const operators = ['+', '-', '*', '/', '.'];
    for (let i = 0; i < cleanedFormula.length; i++) {
        const currentChar = cleanedFormula[i];
        const nextChar = cleanedFormula[i + 1];

        // Kiểm tra nếu có hai phép toán liên tiếp
        if (operators.includes(currentChar) && operators.includes(nextChar)) {
            return false;
        }

        // Kiểm tra nếu công thức bắt đầu hoặc kết thúc không hợp lệ
        if (i === 0 && operators.includes(currentChar)) return false; // Bắt đầu với phép toán
        if (i === cleanedFormula.length - 1 && operators.includes(currentChar)) return false; // Kết thúc với phép toán
        if (currentChar === '}' && nextChar === '{') {
            return false;
        }
        if ((currentChar === ')' || currentChar === '}') && nextChar === '.') {
            return false;
        }
        if (currentChar === '.' && (nextChar === '(' || nextChar === '{')) {
            return false;
        }
        if ((currentChar === ')' && nextChar === '(') || (currentChar === '(' && nextChar === ')')) {
            return false;
        }
        if (/\d/.test(currentChar) && (nextChar === '(' || nextChar === '{')) {
            return false;
        }
        if (/\d/.test(nextChar) && (currentChar === ')' || currentChar === '}')) {
            return false;
        }
    }

    const tokens = cleanedFormula.split(/[^0-9.]/); // split by non-number and non-dot characters
    for (const token of tokens) {
        if (token.split('.').length > 2) {
            return false; // invalid: more than one dot in a number
        }
    }

    return true; // Công thức hợp lệ
};

const ModalUpdateFormula = memo(({
    show,
    onHide,
    onSubmit,
    isNew,
    code,
    dataTable
}) => {
    const { formatMessage } = useIntl();
    const [currentField, setCurrentField] = useState(null)
    const [nameSearch, setNameSearch] = useState(null)
    const {addToast} = useToasts()

    const {data, loading, error} = useQuery(query_vrAllFieldReport, {
        fetchPolicy: 'cache-and-network'
    })

    const {data: dataGroup, loading: loadingDataGroup} = useQuery(query_vrAllGroupFieldReport, {
        fetchPolicy: 'cache-and-network'
    })

    const optionGroup = useMemo(() => {
        if (!dataGroup?.vrAllGroupFieldReport?.groups?.length) return []
        return dataGroup?.vrAllGroupFieldReport?.groups?.map((item) => {
            return {
                label: item,
                value: item
            } 
        })
    }, [dataGroup])

    const totalFields = useMemo(() => {
        if (!data?.vrAllFieldReport?.fields?.length) return []
        return data?.vrAllFieldReport?.fields?.map(field => {
            return {
                ...field,
                value: field?.code,
                label: field?.name,
                type: field?.data_type == 'value' ? 'Giá trị' : 'Công thức',
                format: field?.data_format == 'string' ? 'Chuỗi' : (field?.data_format == 'number' ? 'Số' : 'Phần trăm'),
                is_custom: 0
            }
        })
    }, [data])

    const optionFields = useMemo(() => {
        if (!data?.vrAllFieldReport?.fields?.length) return []
        return data?.vrAllFieldReport?.fields?.map(field => {
            return {
                ...field,
                value: field?.code,
                label: field?.name,
                type: field?.data_type == 'value' ? 'Giá trị' : 'Công thức',
                format: field?.data_format == 'string' ? 'Chuỗi' : (field?.data_format == 'number' ? 'Số' : 'Phần trăm'),
                is_custom: 0
            }
        })?.filter(item => !dataTable?.map(row => row?.code)?.includes(item?.code))
    }, [data, dataTable])


    useMemo(() => {
        if(isNew) {
            setCurrentField(optionFields?.length ? optionFields[0] : null)
        } else {
            let current = dataTable?.find(item => item?.code == code) || {}
            setCurrentField({
                ...current,
                value: current?.code,
                label: current?.name,
                type: current?.data_type == 'value' ? 'Giá trị' : 'Công thức',
                format: current?.data_format == 'string' ? 'Chuỗi' : (current?.data_format == 'number' ? 'Số' : 'Phần trăm'),
                is_custom: 0
            })
        }
    }, [optionFields, isNew, dataTable])
    const handleClick = (value) => {
        setCurrentField(prev => ({
            ...prev,
            calculation_formula: prev?.calculation_formula ? `${prev?.calculation_formula + value}` : value
        }))
    }

    const replaceCodeWithName = (formula) => {
        if (!formula) return '';
        
        let newFormula = formula;
        totalFields?.forEach(field => {
            const regex = new RegExp(`\\{${field.value}\\}`, 'g'); // Tìm chính xác {field.value}
            newFormula = newFormula.replace(regex, `{${field.label}}`); // Thay thế bằng {field.label}
        });
        return newFormula;
    };

    const validateSchema = Yup.object().shape({
        name: Yup.string()
            .required(
                formatMessage({
                    defaultMessage: "Vui lòng nhập Tên chỉ số",
                })
            )
            .max(255, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 255, name: formatMessage({ defaultMessage: "Tên chỉ số" }) }))
            .test(
                'chua-ky-tu-space-o-dau-cuoi',
                formatMessage({ defaultMessage: 'Tên chỉ số không được chứa dấu cách ở đầu và cuối' }),
                (value, context) => {
                    if (!!value) {
                        return value.length == value.trim().length;
                    }
                    return false;
                },
            )
            .test(
                'chua-ky-tu-2space',
                formatMessage({ defaultMessage: 'Tên chỉ số không được chứa 2 dấu cách liên tiếp' }),
                (value, context) => {
                    if (!!value) {
                        return !(/\s\s+/g.test(value))
                    }
                    return false;
                },
            ),
    });
    return (
        <Formik
            initialValues={{
                name: currentField?.name || '',
            }}
            validationSchema={validateSchema}
            enableReinitialize
            onSubmit={() => {
                onConfirm(currentField)
            }}
        >
            {({ handleSubmit, values, validateForm, setFieldValue, errors }) => {
                console.log(currentField)
                return (
                    <Modal
                        show={show}
                        aria-labelledby="example-modal-sizes-title-sm"
                        centered
                        onHide={onHide}
                        backdrop={true}
                        size='lg'
                    >
                        <Modal.Body className="overlay overlay-block cursor-default">
                            <div className='row mb-4 d-flex align-items-center'>
                                <div className='col-12'>
                                    <div className='row mb-4 d-flex align-items-center'>
                                        <div className='col-3'>{formatMessage({defaultMessage: 'Chỉ số'})}</div>
                                        <div className='col-9'>
                                            <Select 
                                                options={optionFields}
                                                components={animatedComponents}
                                                value={currentField}
                                                isLoading={false}
                                                onChange={value => {
                                                    if(value?.value) {
                                                        setCurrentField(pre => ({
                                                            ...value,
                                                            group_name: pre?.group_name
                                                        }))
                                                    } else {
                                                        setCurrentField(null)
                                                    }
                                                }}
                                                formatOptionLabel={(option, labelMeta) => {
                                                    return <div className='d-flex align-items-center'>
                                                        <strong>{option?.old_name}</strong>
                                                        <span className='ml-2'>{`(${option?.format})`}</span>
                                                    </div>
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className='row mb-4 d-flex align-items-center'>
                                        <div className='col-3'>{formatMessage({defaultMessage: 'Tên chỉ số'})}</div>
                                        <div className='col-9'>
                                            <Field
                                                name={`name`}
                                                component={InputVertical}
                                                placeholder={formatMessage({ defaultMessage: 'Nhập tên chỉ số' })}
                                                label={""}
                                                maxChar={255}
                                                nameTxt={"--"}
                                                disabled={true}
                                                countChar
                                                required
                                                value={(currentField?.name)}
                                                customFeedbackLabel={' '}
                                                onChangeValue={(e) => {
                                                    setCurrentField(pre => {
                                                        return {
                                                            ...pre,
                                                            name: e?.target?.value
                                                        }
                                                    })
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className='row mb-4 d-flex align-items-center'>
                                        <div className='col-3'>{formatMessage({defaultMessage: 'Tooltip'})}</div>
                                        <div className='col-9'>
                                            <textarea
                                                className="form-control"
                                                maxLength={1000}
                                                disabled={true}
                                                value={currentField?.tooltip || ''}
                                                onChange={(e) => {
                                                    setCurrentField({ ...currentField, tooltip: e?.target?.value?.replace(/\s+/g, ' ') })}}
                                                rows={2}
                                                style={{ background: '#F7F7FA', borderRadius: 0, border: 'none' ,scrollbarGutter: 'stable'}}
                                            />
                                        </div>
                                    </div>
                                    <div className='row mb-4 d-flex align-items-center'>
                                        <div className='col-3'>{formatMessage({defaultMessage: 'Danh mục'})}</div>
                                        <div className='col-9'>
                                            <CreatableSelect
                                                placeholder={formatMessage({ defaultMessage: "Chọn hoặc thêm mới danh mục" })}
                                                value={optionGroup?.find(opt => opt?.value == currentField?.group_name) || (currentField?.group_name ? { label: currentField?.group_name, value: currentField?.group_name } : null)}
                                                onChange={value => {
                                                    if (value?.label?.trim()?.length > 50) {
                                                        addToast(formatMessage({ defaultMessage: 'Tên danh mục tối đa chỉ được 50 ký tự' }), { appearance: 'error' });
                                                        return;
                                                    }
                                                    setCurrentField(pre => {
                                                        return {
                                                            ...pre, 
                                                            group_name: value?.value
                                                        }
                                                    })
                                                }}
                                                options={optionGroup}
                                                formatCreateLabel={(inputValue) => formatMessage({ defaultMessage: "Tạo mới: {value}" }, { value: inputValue })}
                                            />
                                        </div>
                                    </div>
                                    <div className='row mb-4 d-flex align-items-center'>
                                        <div className='col-3'>{formatMessage({defaultMessage: 'Mã chỉ số'})}</div>
                                        <div className='col-9'>
                                            <Select 
                                                options={totalFields}
                                                components={animatedComponents}
                                                value={currentField}
                                                isLoading={false}
                                                isDisabled={true}
                                                formatOptionLabel={(option, labelMeta) => {
                                                    return <div className='d-flex align-items-center'>
                                                        <span>{option?.code}</span>
                                                    </div>
                                                }}
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className='row mb-4 d-flex align-items-center'>
                                        <div className='col-3'>{formatMessage({defaultMessage: 'Loại chỉ số'})}</div>
                                        <div className='col-9'>
                                            <Select 
                                                options={totalFields}
                                                components={animatedComponents}
                                                value={currentField}
                                                isLoading={false}
                                                isDisabled={true}
                                                formatOptionLabel={(option, labelMeta) => {
                                                    return <div className='d-flex align-items-center'>
                                                        <span>{option?.type}</span>
                                                    </div>
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className='row mb-4 d-flex align-items-center'>
                                        <div className='col-3'>{formatMessage({defaultMessage: 'Format'})}</div>
                                        <div className='col-9'>
                                            <Select 
                                                options={totalFields}
                                                components={animatedComponents}
                                                value={currentField}
                                                isLoading={false}
                                                isDisabled={true}
                                                formatOptionLabel={(option, labelMeta) => {
                                                    return <div className='d-flex align-items-center'>
                                                        <span>{option?.format}</span>
                                                    </div>
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {currentField?.data_type == 'calculation' && <div className='row mb-4 d-flex align-items-center'>
                                <div className='col-3'>{formatMessage({defaultMessage: 'Công thức'})}</div>
                                <div className='col-9'>
                                    <input
                                        type="text" 
                                        className="form-control" 
                                        value={replaceCodeWithName(currentField?.calculation_formula) || ''}
                                        placeholder={formatMessage({defaultMessage: 'Nhập công thức'})}
                                        readOnly={true}
                                    />
                                </div>
                            </div>}
                        </Modal.Body>
                        <Modal.Footer>
                            <div className="form-group mb-0">
                                <button
                                    className="btn btn-light btn-elevate mr-3"
                                    style={{ width: 120 }}
                                    onClick={e => {
                                        e.preventDefault();
                                        onHide();
                                    }}
                                >
                                    <span className="font-weight-boldest">
                                        {formatMessage({ defaultMessage: 'Hủy' })}
                                    </span>
                                </button>
                                <button
                                    className={`btn btn-primary font-weight-bold`}
                                    style={{ width: 120 }}
                                    onClick={async () => {
                                        let error = await validateForm()
                                        if (Object.keys(error).length > 0) {
                                            handleSubmit();
                                            return;
                                        } else {
                                            if(!currentField?.group_name) {
                                                addToast(formatMessage({defaultMessage: 'Vui lòng chọn danh mục'}), {appearance: 'error'})
                                                return
                                            }
                                            
                                            if(currentField?.data_type == 'calculation' && !currentField?.calculation_formula) {
                                                addToast(formatMessage({defaultMessage: 'Vui lòng nhập công thức'}), {appearance: 'error'})
                                                return
                                            }
    
                                            if(currentField?.data_type == 'calculation' && !!currentField?.calculation_formula && !validateFormula(currentField?.calculation_formula)) {
                                                addToast(formatMessage({defaultMessage: 'Công thức không hợp lệ'}), {appearance: 'error'})
                                                return
                                            }
    
                                            if(isNew && !!dataTable?.length && dataTable?.map(item => item?.code)?.includes(currentField?.code)) {
                                                addToast(formatMessage({defaultMessage: 'Chỉ số đã tồn tại trong template'}), {appearance: 'error'})
                                                return
                                            }
                                            onSubmit(currentField)
                                        }
                                    }}
                                >
                                    <span className="font-weight-boldest">
                                        {formatMessage({ defaultMessage: 'Đồng ý' })}
                                    </span>
                                </button>
                            </div>
                        </Modal.Footer>
                    </Modal>
                )}}
                </Formik>
    )
});

export default ModalUpdateFormula;