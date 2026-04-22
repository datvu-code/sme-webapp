import { useFormikContext } from 'formik';
import React from 'react';
import { useIntl } from 'react-intl';
import { Checkbox } from '../../../../../_metronic/_partials/controls';
import { OTHER } from '../config';

const Other = () => {
    const { setFieldValue, values } = useFormikContext()
    const { formatMessage } = useIntl()

    return (
        <div className='mt-4 px-4 border pb-4'>
            <h3 style={{ fontSize: "16px", lineHeight: "42px", fontWeight: 700 }}>
                {formatMessage({ defaultMessage: "CÀI ĐẶT KHÁC" })}
            </h3>
            {OTHER.map((op, idx) => {
                const key = "check_other"
                return <div key={idx} className='d-flex align-items-center mt-3 ml-4'>
                    <Checkbox
                        isSelected={values[key]?.includes(op.value)}
                        disabled={!!values['isEditButDisable']}
                        onChange={(e) => {
                            if (!!e.target.checked)
                                setFieldValue(key, [...values[key], op.value])
                            else setFieldValue(key, values[key]?.filter(c => c != op.value))
                        }}
                    />
                    {op.label}
                </div>
            })}
        </div>
    )
}

export default Other