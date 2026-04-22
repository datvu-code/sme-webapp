/*
 * Created by duydatpham@gmail.com on 09/06/2021
 * Copyright (c) 2021 duydatpham@gmail.com
 */
import { useFormikContext } from 'formik';
import React, { memo, useRef } from 'react'
import { FieldFeedbackLabel } from '../../../../../_metronic/_partials/controls';
import { useProductsUIContext } from '../../ProductsUIContext';

const getFieldCSSClasses = (touched, errors) => {
    const classes = ["form-control"];
    // if (touched && errors) {
    //     // classes.push("is-invalid");
    // }

    // if (touched && !errors) {
    //     classes.push("is-valid");
    // }

    return classes.join(" ");
};

export default memo(({ value, attribute_id, onChange }) => {
    const {
        removeValueToAttributeSelected,
        updateValueToAttributeSelected,
        productEditing,
    } = useProductsUIContext();
    const { setFieldValue, errors, touched, values, setFieldTouched, submitCount } = useFormikContext();
    const _refsubmitCount = useRef(submitCount)
    let name = `att-${attribute_id}-${value.code}`

    return <div className={`input-group`}>
        <input type="text" name={name} className={getFieldCSSClasses(touched[name] || submitCount != _refsubmitCount.current, errors[name])} placeholder=""
            value={values[name] || ''}
            onChange={(e) => {
                let _value = e.target.value
                setFieldValue(name, _value)
                setFieldValue('__changed__', true)
            }}
            onBlur={e => {
                updateValueToAttributeSelected(attribute_id, e.target.value, value.code)
                setFieldTouched(name, true)
                !!onChange && onChange()
            }}
            style={{
                background: '#F7F7FA', borderRadius: 6,
                border: (touched[name] || submitCount != _refsubmitCount.current) && errors[name] ? '1px solid #f14336' : 'none',
                marginRight: 8,
                padding: '5px',
                marginLeft: 8
            }}
        />
        {(!values[`disable-edit-attribute`] || !values[`disable-att-value-${attribute_id}-${value.code}`] || productEditing?.status == 2) && <div className="input-group-append" style={{ zIndex: 1 }} >
            <button className="btn btn-icon btn-light-danger" type="button"
                onClick={e => {
                    e.preventDefault();
                    removeValueToAttributeSelected(attribute_id, value.code)
                    setFieldValue('__changed__', true)
                }}
            ><i className="far fa-trash-alt"></i></button>
        </div>}
        <FieldFeedbackLabel
            error={errors[name]}
            touched={touched[name] || submitCount != _refsubmitCount.current}
            label={false}
            type={'text'}
            customFeedbackLabel={''}
        />
    </div>
})