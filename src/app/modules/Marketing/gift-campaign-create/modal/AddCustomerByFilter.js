import React, { useCallback, useEffect, useMemo, useState, useImperativeHandle, forwardRef } from 'react'
import { useIntl } from 'react-intl'
import { InfoIcon } from '../../../Order/order-v2/Icon'
import Select from 'react-select'
import { useLazyQuery } from '@apollo/client'
import query_crmGetTag from '../../../../../graphql/query_crmGetTag'

const AddCustomerByFilter = forwardRef(({ setListTagSelected, conditions = [], setConditions = () => { } }, ref) => {
    const { formatMessage } = useIntl()
    const [validationErrors, setValidationErrors] = useState({})

    const ensureConditions = useCallback((items) => {
        if (!Array.isArray(items) || !items.length) return [{ field: "", value: "" }];
        return items;
    }, []);

    const safeConditions = ensureConditions(conditions);

    // --- Validation function ---
    const validate = useCallback(() => {
        const errors = {}
        safeConditions.forEach((condition, index) => {
            if (condition.field && !condition.value) {
                errors[index] = formatMessage({ defaultMessage: "Vui lòng chọn giá trị" })
            }
        })
        setValidationErrors(errors)
        return Object.keys(errors).length === 0
    }, [safeConditions, formatMessage])

    // --- Expose validate function to parent ---
    useImperativeHandle(ref, () => ({
        validate
    }), [validate])

    // --- Clear validation errors when conditions change ---
    useEffect(() => {
        setValidationErrors({})
    }, [conditions])

    // --- Select styles dùng chung ---
    const getSelectStyles = useCallback((hasError) => ({
        control: (base, state) => ({
            ...base,
            backgroundColor: '#F7F7FA',
            borderColor: hasError ? '#F1416C' : '#E4E6EF',
            boxShadow: hasError ? '0 0 0 0.2rem rgba(241, 65, 108, 0.25)' : 'none',
            minHeight: '38px',
            '&:hover': {
                borderColor: hasError ? '#F1416C' : '#E4E6EF'
            }
        })
    }), [])

    // --- Select wrapper để giảm lặp ---
    const SelectWrapper = useCallback((props) => {
        const { hasError, ...restProps } = props
        return (
            <Select
                classNamePrefix='react-select'
                styles={getSelectStyles(hasError)}
                isClearable
                {...restProps}
            />
        )
    }, [getSelectStyles])

    // ================== CUSTOMER TYPE OPTIONS ==================
    const TYPE_CUSTOMER_OPTIONS = useMemo(() => ([
        { label: formatMessage({ defaultMessage: "Khách hàng mới" }), value: "1" },
        { label: formatMessage({ defaultMessage: "Khách hàng cũ" }), value: "0" },
    ]), [formatMessage])

    // --- Action ---
    const addRowCondition = () => {
        setConditions(prev => {
            const base = ensureConditions(prev);
            return [...base, { field: "", value: "" }];
        })
    }

    const removeRowCondition = (index) => {
        setConditions(prev => {
            const base = ensureConditions(prev);
            if (base.length <= 1) return base;
            return base.filter((_, idx) => idx !== index);
        })
    }

    const updateField = (index, key, val) => {
        setConditions(prev => {
            const base = ensureConditions(prev);
            return base.map((item, idx) => idx === index ? { ...item, [key]: val } : item);
        })
    }

    // ================== TAG API ==================
    const [getTags, { data: dataTags, loading: loadingTags }] = useLazyQuery(query_crmGetTag, {
        fetchPolicy: 'cache-and-network'
    })

    useEffect(() => {
        getTags()
    }, [getTags])

    const tagOptions = useMemo(() => {
        if (!dataTags?.crmGetTag) return []
        return dataTags.crmGetTag.map(tag => ({
            value: String(tag.id),
            label: tag.title,
        }))
    }, [dataTags])

    const getSelectedTagOptions = (value) => {
        if (!value) return []
        const ids = String(value).split(',').filter(Boolean)
        return ids.map(id => tagOptions.find(op => op.value === id) || { value: id, label: id })
    }

    const getSelectedCustomerType = (value) => {
        if (!value) return []
        const ids = value
            .split(',')
            .map(item => item?.trim())
            .filter(Boolean)
        return TYPE_CUSTOMER_OPTIONS.filter(opt => ids.includes(opt.value))
    }

    // ================== SUMMARY FOR PARENT (TAGS & CUSTOMER TYPE) ==================
    useEffect(() => {
        if (!setListTagSelected) return

        const summary = []

        const activeConditions = (conditions || []).filter(item => item?.field && item?.value)

        activeConditions.forEach(c => {
            if (!c.field || !c.value) return

            if (c.field === 'tags') {
                const ids = String(c.value).split(',').filter(Boolean)
                if (!ids.length) return
                // Lấy title của các tag từ tagOptions
                const tagTitles = ids
                    .map(id => {
                        const tagOption = tagOptions.find(opt => opt.value === id)
                        return tagOption ? tagOption.label : id
                    })
                    .filter(Boolean)
                    .join(', ')
                summary.push({
                    id: 'tags',
                    field: 'tags',
                    value: String(c.value),
                    _label: `Tag: ${tagTitles}`,
                })
            }

            if (c.field === 'typeCustomer') {
                const ids = String(c.value).split(',').filter(Boolean)
                if (!ids.length) return
                const labels = TYPE_CUSTOMER_OPTIONS
                    .filter(opt => ids.includes(opt.value))
                    .map(opt => opt.label)
                    .join(', ')

                summary.push({
                    id: 'typeCustomer',
                    field: 'typeCustomer',
                    value: String(c.value),
                    _label: `Loại khách hàng: ${labels}`,
                })
            }
        })

        setListTagSelected(summary)
    }, [conditions, setListTagSelected, TYPE_CUSTOMER_OPTIONS, tagOptions])

    // ================== Available Fields ==================
    const getAvailableOptions = (currentIndex) => {
        const selectedFields = safeConditions
            .filter((_, idx) => idx !== currentIndex)
            .map(c => c.field)
            .filter(Boolean)

        const base = [
            { label: formatMessage({ defaultMessage: "Tags" }), value: "tags" },
            { label: formatMessage({ defaultMessage: "Loại khách hàng" }), value: "typeCustomer" }
        ]

        return base.filter(opt => !selectedFields.includes(opt.value))
    }

    const canAddMore = getAvailableOptions(conditions.length).length > 0

    // ================== RENDER ==================
    return (
        <>
            {/* BOX MESSAGE */}
            <div
                className='d-flex align-items-center'
                style={{
                    border: '1px solid #1169cc',
                    borderRadius: '8px',
                    padding: '10px 8px',
                    marginBottom: '10px',
                    backgroundColor: '#F5F5F5',
                }}
            >
                <InfoIcon />
                <div className='ml-2'>
                    {formatMessage({
                        defaultMessage:
                            "Khách hàng mới đáp ứng các điều kiện bên dưới sẽ tự động được áp dụng ưu đãi này. Điều kiện có thể được cập nhật bất kỳ lúc nào."
                    })}
                </div>
            </div>

            {/* WRAPPER */}
            <div
                style={{
                    border: '1px solid #e4e6ef',
                    borderRadius: '8px',
                    padding: '10px 8px',
                    marginBottom: '10px',
                    backgroundColor: '#FDFDFD',
                    fontSize: '14px',
                }}
            >
                <h3 style={{ fontSize: 15, fontWeight: 500 }}>
                    {formatMessage({ defaultMessage: "Thiết lập điều kiện lọc" })}
                </h3>

                <div className="mt-3">
                    {safeConditions.map((c, index) => {
                        const isCustomerType = c.field === "typeCustomer"
                        const availableOptions = getAvailableOptions(index)

                        return (
                            <div key={index} className="d-flex mb-5 row" style={{ alignItems: 'flex-start' }}>
                                {/* Field select */}
                                <div className='col-5'>
                                    <SelectWrapper
                                        placeholder={formatMessage({ defaultMessage: 'Chọn trường' })}
                                        options={availableOptions}
                                        value={availableOptions.find(opt => opt.value === c.field) || null}
                                        onChange={(opt) => {
                                            updateField(index, 'field', opt?.value || "")
                                            updateField(index, 'value', "")
                                        }}
                                    />
                                </div>

                                {/* Value select */}
                                <div className='col-6'>
                                    {!c.field ? (
                                        <SelectWrapper
                                            placeholder={formatMessage({ defaultMessage: "Chọn giá trị" })}
                                            options={[]}
                                            value={null}
                                            hasError={!!validationErrors[index]}
                                        />
                                    ) : isCustomerType ? (
                                        <>
                                            <SelectWrapper
                                                placeholder={formatMessage({ defaultMessage: "Chọn loại khách hàng" })}
                                                isMulti
                                                options={TYPE_CUSTOMER_OPTIONS}
                                                value={getSelectedCustomerType(c.value)}
                                                hasError={!!validationErrors[index]}
                                                onChange={(values) => {
                                                    const serialized = (values || []).map(v => v.value).join(',')
                                                    updateField(index, 'value', serialized)
                                                    // Clear error when value is selected
                                                    if (validationErrors[index]) {
                                                        setValidationErrors(prev => {
                                                            const newErrors = { ...prev }
                                                            delete newErrors[index]
                                                            return newErrors
                                                        })
                                                    }
                                                }}
                                            />
                                            {validationErrors[index] && (
                                                <div style={{ color: '#F1416C', fontSize: '12px', marginTop: '4px' }}>
                                                    {validationErrors[index]}
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            <SelectWrapper
                                                placeholder={formatMessage({ defaultMessage: "Chọn tag" })}
                                                isMulti
                                                options={tagOptions}
                                                isLoading={loadingTags}
                                                value={getSelectedTagOptions(c.value)}
                                                hasError={!!validationErrors[index]}
                                                onChange={(values) => {
                                                    const serialized = (values || []).map(v => v.value).join(',')
                                                    updateField(index, 'value', serialized)
                                                    // Clear error when value is selected
                                                    if (validationErrors[index]) {
                                                        setValidationErrors(prev => {
                                                            const newErrors = { ...prev }
                                                            delete newErrors[index]
                                                            return newErrors
                                                        })
                                                    }
                                                }}
                                            />
                                            {validationErrors[index] && (
                                                <div style={{ color: '#F1416C', fontSize: '12px', marginTop: '4px' }}>
                                                    {validationErrors[index]}
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>

                                {/* Delete */}
                                <div
                                    role="button"
                                    className="text-danger col-1 d-flex align-items-center justify-content-center"
                                    onClick={() => removeRowCondition(index)}
                                    style={{ transform: 'translateY(10px) translateX(-10px)' }}
                                >
                                    <i className="fas fa-trash" />
                                </div>
                            </div>
                        )
                    })}

                    {/* ADD BUTTON (auto hide) */}
                    {canAddMore && (
                        <div
                            style={{ color: '#ff5629', width: 'fit-content', cursor: 'pointer' }}
                            onClick={addRowCondition}
                        >
                            <span style={{ fontSize: 16, fontWeight: 500, marginRight: '4px' }}>+</span>
                            {formatMessage({ defaultMessage: "Thêm điều kiện" })}
                        </div>
                    )}
                </div>
            </div>
        </>
    )
})

AddCustomerByFilter.displayName = 'AddCustomerByFilter'

export default AddCustomerByFilter
