import React, { useEffect, useRef, useState } from "react";
import { FieldFeedbackLabel } from "../../_metronic/_partials/controls/forms/FieldFeedbackLabel";
import { useFormikContext } from "formik";
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { Input } from './Input';

/**
 * Input controlled by Formik with resilient local state.
 * Keeps a local display value so that parent reinit (e.g. enableReinitialize + async setInitialValues)
 * does not wipe user input. Syncs from field.value only until the user has typed once.
 */
export function InputVertical({
    field, // { name, value, onChange, onBlur }
    form: { touched, errors, submitCount }, // also values, setXXXX, handleXXXX, dirty, isValid, status, etc.
    label,
    labelPosition = 'outside', // 'outside' or 'inside'
    leftIcon,
    rightIcon,
    size = 'default', // 'default', 'medium', 'large'
    style,
    withFeedbackLabel = true,
    customFeedbackLabel,
    disabled = false,
    hideText,
    type = "text",
    required = false,
    loading = false,
    addOnRight = "",
    tooltip = "",
    countChar = false,
    maxChar,
    absolute = false,
    isPhone = false,
    onBlurChange,
    onIsChangeState,
    decimalScale = 0,
    placeholder = "",
    onChangeValue,
    onFocusChangeValue,
    isCampaign = false,
    allowNegative = false,
    thousandSeparator = true,
    ...props
}) {
    const _refSubmitCount = useRef(submitCount);
    const { setFieldValue } = useFormikContext();
    const userHasTypedRef = useRef(false);

    const toDisplay = (v) => (v != null && v !== '' ? String(v) : '');

    const [localDisplayValue, setLocalDisplayValue] = useState(() => toDisplay(field.value));
    const [debounced] = useDebouncedValue(localDisplayValue, 500);

    useEffect(() => {
        if (onIsChangeState) {
            onIsChangeState(debounced);
        }
    }, [debounced, onIsChangeState]);

    useEffect(() => {
        if (!userHasTypedRef.current) {
            setLocalDisplayValue(toDisplay(field.value));
        }
    }, [field.value]);

    const isTouched = touched[field.name] || submitCount !== _refSubmitCount.current;
    const fieldError = errors[field.name];

    const handleChange = (e) => {
        if (type === 'number') {
            const cleanValue = e.target.value.replaceAll(',', '');
            userHasTypedRef.current = true;
            setLocalDisplayValue(cleanValue);
            if (isCampaign) {
                setFieldValue(field.name, cleanValue);
            }
        } else {
            userHasTypedRef.current = true;
            const v = e?.target?.value ?? '';
            setLocalDisplayValue(v);
            setFieldValue('__changed__', true);
            setFieldValue(field.name, v);
            field.onChange(e);
            if (onChangeValue) {
                onChangeValue(v);
            }
        }
    };

    const handleBlur = (e) => {
        field.onBlur(e);
    };

    const handleValueChange = (value) => {
        if (type === 'number') {
            userHasTypedRef.current = true;
            const next = value.floatValue != null ? value.floatValue : (value.value ?? '');
            setLocalDisplayValue(next === '' ? '' : next);

            if (isCampaign) return;

            if (onChangeValue) {
                onChangeValue(value.value);
            }
            setFieldValue('__changed__', true);

            if (isPhone) {
                setFieldValue(field.name, value.value);
                return;
            }

            const finalValue = value.floatValue
                ? (decimalScale === 0 ? Math.floor(value.floatValue) : value.floatValue)
                : value.floatValue;
            setFieldValue(field.name, finalValue);
        }
    };

    const handleFocusChangeValue = (value) => {
        if (type === 'number' && onFocusChangeValue) {
            onFocusChangeValue(value);
        }
    };

    return (
        <>
            <Input
                value={localDisplayValue}
                onChange={handleChange}
                onBlur={handleBlur}
                label={label}
                labelPosition={labelPosition}
                leftIcon={leftIcon}
                rightIcon={rightIcon}
                size={size}
                style={style}
                disabled={disabled}
                hideText={hideText}
                type={type}
                required={required}
                loading={loading}
                addOnRight={addOnRight}
                tooltip={tooltip}
                countChar={countChar}
                maxChar={maxChar}
                decimalScale={decimalScale}
                placeholder={placeholder}
                onChangeValue={handleValueChange}
                onFocusChangeValue={handleFocusChangeValue}
                onBlurChange={onBlurChange}
                allowNegative={allowNegative}
                thousandSeparator={thousandSeparator}
                error={fieldError}
                touched={isTouched}
                {...props}
            />
            {withFeedbackLabel && (
                <FieldFeedbackLabel
                    error={fieldError}
                    touched={isTouched}
                    label={label}
                    type={type}
                    customFeedbackLabel={customFeedbackLabel}
                    absolute={absolute}
                />
            )}
        </>
    );
}

