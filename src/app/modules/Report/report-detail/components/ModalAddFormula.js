import React, { memo, useMemo, useRef, useState, useEffect } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import Select from "react-select";
import makeAnimated from 'react-select/animated';
import query_vrAllFieldReport from '../../../../../graphql/query_vrAllFieldReport';
import { useQuery } from '@apollo/client';
import { useToasts } from 'react-toast-notifications';
import { InputVertical, TextArea } from '../../../../../_metronic/_partials/controls';
import { Field, Formik } from 'formik';
import CreatableSelect from 'react-select/creatable';
import query_vrAllGroupFieldReport from '../../../../../graphql/query_vrAllGroupFieldReport';
import { v4 as uuidv4 } from 'uuid';
import * as Yup from 'yup'
import { TooltipWrapper } from '../../../Finance/payment-reconciliation/common/TooltipWrapper';

const animatedComponents = makeAnimated();

const validateFormula = (formula) => {
    const cleanedFormula = formula.replace(/\s+/g, '');

    let balance = 0;
    for (let char of cleanedFormula) {
        if (char === '(') balance++;
        if (char === ')') balance--;
        if (balance < 0) return false;
    }
    if (balance !== 0) return false;

    const operators = ['+', '-', '*', '/', '.'];
    for (let i = 0; i < cleanedFormula.length; i++) {
        const currentChar = cleanedFormula[i];
        const nextChar = cleanedFormula[i + 1];

        if (operators.includes(currentChar) && operators.includes(nextChar)) {
            return false;
        }
        if (i === 0 && operators.includes(currentChar)) return false;
        if (i === cleanedFormula.length - 1 && operators.includes(currentChar)) return false;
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

    return true;
};

const optionFormat = [
    {
        value: 'number', 
        label: 'Số'
    },
    {
        value: 'percent', 
        label: 'Phần trăm'
    }
]

const ModalAddFormula = memo(({
    show,
    onHide,
    onConfirm,
    isNew,
    code,
    dataTable
}) => {
    const { formatMessage } = useIntl();
    const [currentField, setCurrentField] = useState(null)
    const [nameSearch, setNameSearch] = useState(null)
    const {addToast} = useToasts()
    const inputRef = useRef(null);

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
            }
        })
    }, [data])

    useMemo(() => {
        if(isNew) {
            setCurrentField({
                code: uuidv4(),
                name: '',
                data_format: '',
                data_type: 'calculation',
                tooltip: '',
                calculation_formula: '',
                is_custom: 1
            })
        } else {
            let current = dataTable?.find(item => item?.code == code) || {}
            setCurrentField(current)
        }
    }, [isNew, dataTable])
    console.log(currentField)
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
            const regex = new RegExp(`\\{${field.value}\\}`, 'g');
            newFormula = newFormula.replace(regex, `{${field.label}}`);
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
        tooltip: Yup.string()
            .max(1000, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 1000, name: formatMessage({ defaultMessage: "Tooltip" }) }))
    });


    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.scrollLeft = inputRef.current.scrollWidth;
        }
    }, [currentField?.calculation_formula]);
    
    return (
        <Formik
            initialValues={{
                name: currentField?.name || '',
                tooltip: currentField?.tooltip || ''
            }}
            validationSchema={validateSchema}
            enableReinitialize
            onSubmit={() => {
                onConfirm(currentField)
            }}
        >
            {({ handleSubmit, values, validateForm, setFieldValue, errors }) => {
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
                                <div className='col-8'>
                                    <div className='row mb-4 d-flex align-items-center'>
                                        <div className='col-3'>{formatMessage({defaultMessage: 'Tên chỉ số'})}</div>
                                        <div className='col-9'>
                                            <Field
                                                name={`name`}
                                                component={InputVertical}
                                                placeholder={formatMessage({ defaultMessage: 'Nhập tên chỉ số' })}
                                                label={""}
                                                maxChar={255}
                                                disabled={true}
                                                nameTxt={"--"}
                                                countChar
                                                required
                                                value={currentField?.name}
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
                                            <Field
                                                name={`tooltip`}
                                                component={TextArea}
                                                placeholder={formatMessage({ defaultMessage: "Nhập ghi chú" })}
                                                label={''}
                                                disabled={true}
                                                required={false}
                                                customFeedbackLabel={' '}
                                                cols={['', 'col-12']}
                                                countChar
                                                maxChar={'1000'}
                                                rows={2}
                                                onChanged={(e) => {
                                                    setCurrentField(pre => {
                                                        return {
                                                            ...pre,
                                                            tooltip: e?.target?.value?.replace(/\s+/g, ' ')
                                                        }
                                                    })
                                                }}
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
                                        <div className='col-3'>{formatMessage({defaultMessage: 'Loại chỉ số'})}</div>
                                        <div className='col-9'>
                                            <Select 
                                                options={[{value: 'calculation', label: 'Công thức'}]}
                                                components={animatedComponents}
                                                value={{value: 'calculation', label: 'Công thức'}}
                                                isLoading={false}
                                                isDisabled={true}
                                                formatOptionLabel={(option, labelMeta) => {
                                                    return <div className='d-flex align-items-center'>
                                                        <span>{option.label}</span>
                                                    </div>
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className='row mb-4 d-flex align-items-center'>
                                        <div className='col-3'>{formatMessage({defaultMessage: 'Format'})}</div>
                                        <div className='col-9'>
                                            <Select 
                                                options={optionFormat}
                                                components={animatedComponents}
                                                value={optionFormat?.find(item => item?.value == currentField?.data_format)}
                                                isLoading={false}
                                                onChange={(value) => {
                                                    setCurrentField(pre => {
                                                        return {
                                                            ...pre, 
                                                            data_format: value?.value
                                                        }
                                                    })
                                                }}
                                                formatOptionLabel={(option, labelMeta) => {
                                                    return <div className='d-flex align-items-center'>
                                                        <span>{option?.label}</span>
                                                    </div>
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className='col-4'>
                                    <div className=" d-flex flex-column align-items-center justify-content-around h-100 py-6 mb-3" style={{border: '1px solid #e4e6ef', borderRadius: 8}}>
                                        <div className="d-flex justify-content-around w-100 mb-3">
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('+')}><strong style={{fontSize: 16}}>+</strong></button>
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('-')}><strong style={{fontSize: 16}}>-</strong></button>
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('(')}><strong style={{fontSize: 16}}>{`(`}</strong></button>
                                        </div>
                                        <div className="d-flex justify-content-around w-100">
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('*')}><strong style={{fontSize: 16}}>*</strong></button>
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('/')}><strong style={{fontSize: 16}}>/</strong></button>
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick(')')}><strong style={{fontSize: 16}}>{`)`}</strong></button>
                                        </div>
                                    </div>
                                    <div className=" d-flex flex-column align-items-center justify-content-around h-100 py-6" style={{border: '1px solid #e4e6ef', borderRadius: 8}}>
                                        <div className="d-flex justify-content-around w-100 mb-3">
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('7')}><strong style={{fontSize: 16}}>7</strong></button>
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('8')}><strong style={{fontSize: 16}}>8</strong></button>
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('9')}><strong style={{fontSize: 16}}>9</strong></button>
                                        </div>
                                        <div className="d-flex justify-content-around w-100 mb-3">
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('4')}><strong style={{fontSize: 16}}>4</strong></button>
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('5')}><strong style={{fontSize: 16}}>5</strong></button>
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('6')}><strong style={{fontSize: 16}}>6</strong></button>
                                        </div>
                                        <div className="d-flex justify-content-around w-100 mb-3">
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('1')}><strong style={{fontSize: 16}}>1</strong></button>
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('2')}><strong style={{fontSize: 16}}>2</strong></button>
                                            <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('3')}><strong style={{fontSize: 16}}>3</strong></button>
                                        </div>
                                        <div className="d-flex justify-content-between align-items-center w-100 mb-3" style={{ position: 'relative' }}>
                                            {/* Centered button */}
                                            <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
                                                <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('0')}>
                                                    <strong style={{ fontSize: 16 }}>0</strong>
                                                </button>
                                            </div>

                                            {/* Right-aligned button */}
                                            <div className="ml-auto mr-4">
                                                <button className="btn btn-outline-secondary px-6" onClick={() => handleClick('.')}>
                                                    <strong style={{ fontSize: 16 }}>.</strong>
                                                </button>
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </div>
                            <div className='row mb-4 d-flex align-items-center'>
                                <div className='col-2'>{formatMessage({defaultMessage: 'Công thức'})}</div>
                                <div className='col-9'>
                                    <input
                                        ref={inputRef}
                                        type="text" 
                                        className="form-control" 
                                        value={replaceCodeWithName(currentField?.calculation_formula) || ''}
                                        placeholder={formatMessage({defaultMessage: 'Nhập công thức'})}
                                        readOnly={true}
                                    />
                                </div>
                                <div className='col-1'>
                                    <button
                                        className={`btn btn-primary font-weight-bold`}
                                        onClick={() => {setCurrentField(pre => ({
                                            ...pre,
                                            calculation_formula: ''
                                        }))}}
                                    >
                                        <i
                                            className="drawer-filter-icon fas fa-times icon-md text-right cursor-pointer px-0"
                                        ></i>
                                    </button>
                                </div>
                            </div>
                            {currentField?.data_type == 'calculation' && <div className='row'>
                                <div className='col-2'></div>
                                <div className='col-9'>
                                    <div className=" input-icon pr-1" >
                                        <input type="text" className="form-control" placeholder={formatMessage({ defaultMessage: "Tên chỉ số" })}
                                            style={{ height: 40 }}
                                            onBlur={(e) => {
                                                e.preventDefault()
                                                !!setNameSearch && setNameSearch(e.target.value)
                                            }}
                                            defaultValue={nameSearch || ''}
                                            onKeyDown={e => {
                                                if (e.keyCode == 13) {
                                                    e.preventDefault()
                                                    !!setNameSearch && setNameSearch(e.target.value)
                                                }
                                            }}
                                        />
                                        <span><i className="flaticon2-search-1 icon-md ml-6"></i></span>
                                    </div>
                                    <div style={{border: '1px solid #e4e6ef', borderRadius: 8, padding: 12, maxHeight: 200, overflowY: 'auto'}}>
                                        {!!totalFields?.length && (nameSearch ? totalFields?.filter(item => item?.label?.toLowerCase()?.includes(nameSearch?.toLowerCase())) : totalFields)?.map(field => {
                                            return field?.tooltip ? <TooltipWrapper
                                                note={field?.tooltip}
                                            >
                                                <div className='mb-2 cursor-pointer' onClick={() => handleClick(`{${field?.code}}`)}>
                                                    <span>{field?.value}</span>
                                                    <span className='ml-2'>{`(${field?.label})`}</span>
                                                </div>

                                            </TooltipWrapper>
                                            : <div className='mb-2 cursor-pointer' onClick={() => handleClick(`{${field?.code}}`)}>
                                                <span>{field?.value}</span>
                                                <span className='ml-2'>{`(${field?.label})`}</span>
                                            </div>
                                        })}
                                    </div>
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
                                    type='submit'
                                    onClick={() => {
                                        if(!currentField?.group_name) {
                                            addToast(formatMessage({defaultMessage: 'Vui lòng chọn danh mục'}), {appearance: 'error'})
                                            return
                                        }
                                        
                                        if(!currentField?.data_format) {
                                            addToast(formatMessage({defaultMessage: 'Vui lòng chọn kiểu format dữ liệu'}), {appearance: 'error'})
                                            return
                                        }
                                        if(!currentField?.calculation_formula) {
                                            addToast(formatMessage({defaultMessage: 'Vui lòng nhập công thức'}), {appearance: 'error'})
                                            return
                                        }

                                        if(!!currentField?.calculation_formula && !validateFormula(currentField?.calculation_formula)) {
                                            console.log(currentField?.calculation_formula)
                                            addToast(formatMessage({defaultMessage: 'Công thức không hợp lệ'}), {appearance: 'error'})
                                            return
                                        }

                                        handleSubmit()
                                    }}
                                >
                                    <span className="font-weight-boldest">
                                        {formatMessage({ defaultMessage: 'Xác nhận' })}
                                    </span>
                                </button>
                            </div>
                        </Modal.Footer>
                    </Modal>)}} 
        </Formik>
    )
});

export default ModalAddFormula;
