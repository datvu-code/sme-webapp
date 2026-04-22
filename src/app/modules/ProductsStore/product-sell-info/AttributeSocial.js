/*
 * Clone Attribute
 */

import { useFormikContext } from 'formik';
import React, { useCallback, useMemo } from 'react';
import { useIntl } from 'react-intl';
import { useProductsUIContext } from '../ProductsUIContext';
import AttributeText from './items/AttributeText';

const AttributeSocial = ({ attribute, hasProductChannel, title, isCreating }) => {
    const maxValues = 50
    const { formatMessage } = useIntl();
    const {
        addValueToAttributeSelected,
        setAttributesSelected,
    } = useProductsUIContext();
    const { setFieldTouched } = useFormikContext()

    const attrValues = useMemo(() => {
        let _values = attribute.values || [];
        let touched = {};
        _values.forEach(element => {
            touched[`att-${attribute.id}-${element.code}`] = true
        });
        requestAnimationFrame(() => {
            Object.keys(_values).forEach(key => setFieldTouched(key, true, true))
        })
        return _values;
    }, [attribute.values])

    const onSelectGroupAttribute = useCallback((group) => {
        setAttributesSelected(prev => prev.map(attr => {
            if (attr?.id == attribute?.id) {
                return {
                    ...attribute,
                    currentGroupSelect: group
                }
            }
            return attr;
        }))
    }, [attribute]);

    return (
        <div className="mb-4" style={{ borderBottom: '1px solid #F0F0F0' }} >
            <div className='d-flex flex-row ' style={{ alignItems: 'center' }} >
                <span>{title}</span>&ensp;&ensp;
                <h6 className='mb-0'>{attribute.display_name}</h6>
            </div>
            {attribute?.groups?.length > 0 && <div
                className='radio-inline mt-4 d-flex'
                style={{ gap: 20 }}
                onChange={(e) => {
                    const currentValue = e.target.value;
                    const groupSelected = attribute?.groups?.find(group => group?.id == currentValue);
                    onSelectGroupAttribute(groupSelected);
                }}
            >
                {attribute?.groups?.map(_op => {
                    return (
                        <label
                            key={`op-${_op?.id}`}
                            className="radio"
                        >
                            <input
                                type="radio"
                                value={_op?.id}
                                checked={attribute?.currentGroupSelect?.id == _op?.id}
                            />
                            <span></span>
                            {_op?.ref_group_name}
                        </label>
                    )
                })}
            </div>}
            <div className="form-group mt-4" >
                {attrValues.map((_value, index) => {
                    return (
                        <div key={`-att-value-${index}-${attribute.id}`} className='row' style={{ alignItems: 'center', paddingBottom: '0px', marginBottom: '5px' }} >
                            <div className='col-md-4' style={{ padding: '0px' }}>
                                <AttributeText
                                    attribute_id={attribute.id}
                                    value={_value}
                                    index={index}
                                    hasProductChannel={hasProductChannel}
                                    first={index == 0}
                                    last={index == attrValues.length - 1}
                                    isCreating={isCreating}
                                />
                            </div>
                        </div>
                    )
                })}
                {attrValues.length < maxValues && <button href="#" className="btn btn-link-info font-weight-bold"
                    onClick={e => {
                        e.preventDefault()
                        addValueToAttributeSelected(attribute.id, "")
                    }}
                >+ {formatMessage({ defaultMessage: 'Thêm' })} ({attrValues.length}/{maxValues})</button>}
            </div>
        </div >
    )
}
export default AttributeSocial