import React, { useCallback, useMemo } from 'react'
import { useIntl } from 'react-intl'
import { useCustomerInfoScript } from '../CustomerInfoScript'
import { CUSTOMER_INFO_SCRIPT } from '../customer-info-script'
import { Card, CardBody } from '../../../../../_metronic/_partials/controls'
import { Field, useFormikContext } from 'formik'
import DatePicker from 'rsuite/DatePicker'
import { ReSelectVertical } from '../../../../../_metronic/_partials/controls/forms/ReSelectVertical'
import dayjs from 'dayjs'
import { GenderOptions, MaritalStatusOptions } from '../customer-info-helper'

const DEFAULT_HEIGHT = 95

const SectionInfoCustomer = () => {
    const { formatMessage } = useIntl()
    const { scripts } = useCustomerInfoScript()
    const { values, setFieldValue } = useFormikContext()

    const [script_sex, script_birthday, script_marital_status] = useMemo(() => {
        return [
            scripts[CUSTOMER_INFO_SCRIPT.sex],
            scripts[CUSTOMER_INFO_SCRIPT.birthday],
            scripts[CUSTOMER_INFO_SCRIPT.marital_status],
        ]
    }, [scripts])

    const disabledFutureDate = useCallback((date) => {
        if (!date) return false;
        const selected = dayjs(date).startOf('day');
        const tomorrow = dayjs().add(1, 'day').startOf('day');
        return selected.isSame(tomorrow) || selected.isAfter(tomorrow);
    }, []);

    // Locale cho DatePicker
    const dateLocale = useMemo(() => ({
        sunday: 'CN',
        monday: 'T2',
        tuesday: 'T3',
        wednesday: 'T4',
        thursday: 'T5',
        friday: 'T6',
        saturday: 'T7',
        ok: formatMessage({ defaultMessage: 'Đồng ý' }),
        today: formatMessage({ defaultMessage: 'Hôm nay' }),
        yesterday: formatMessage({ defaultMessage: 'Hôm qua' }),
        hours: formatMessage({ defaultMessage: 'Giờ' }),
        minutes: formatMessage({ defaultMessage: 'Phút' }),
        seconds: formatMessage({ defaultMessage: 'Giây' }),
        formattedMonthPattern: 'MM/yyyy',
        formattedDayPattern: 'dd/MM/yyyy',
        last7Days: formatMessage({ defaultMessage: '7 ngày qua' }),
    }), [])

    return (
        <Card>
            <CardBody className="row mb-3">
                <h5 className='col-12 mb-3'>
                    {formatMessage({ defaultMessage: 'Thông tin khách hàng' })}
                </h5>
                <div className="col-4 mb-3" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                    <Field
                        name={script_sex?.name}
                        component={ReSelectVertical}
                        label={script_sex?.label}
                        placeholder={script_sex?.placeholder}
                        required={script_sex?.required}
                        options={GenderOptions}
                        onChange={(selected) => {
                            setFieldValue('__changed__', true)
                            setFieldValue(script_sex?.name, selected)
                        }}
                        customFeedbackLabel={' '}
                        style={{ background: '#fff' }}
                        isClearable={false}
                        controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                    />
                </div>

                <div className="col-4 mb-3" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                    <label className="col-form-label">
                        <span>{script_birthday?.label}</span>
                    </label>
                    <DatePicker
                        value={!!values[script_birthday?.name] ? new Date(dayjs(values[script_birthday?.name]).toDate()) : null}
                        className="date-reserve-options w-100"
                        format="dd/MM/yyyy"
                        placeholder={script_birthday?.placeholder}
                        disabledDate={disabledFutureDate}
                        onChange={(value) => {
                            setFieldValue('__changed__', true)
                            setFieldValue(script_birthday?.name, value)
                        }}
                        disabled={script_birthday?.disable}
                        locale={dateLocale}
                        style={{ background: '#fff' }}
                    />
                </div>

                <div className="col-4 mb-3" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                    <Field
                        name={script_marital_status?.name}
                        component={ReSelectVertical}
                        label={script_marital_status.label}
                        placeholder={script_marital_status.placeholder}
                        required={script_marital_status.required}
                        options={MaritalStatusOptions}
                        customFeedbackLabel={' '}
                        style={{ background: '#fff' }}
                        onChange={(selected) => {
                            setFieldValue(script_marital_status?.name, selected ? selected.value : null)
                        }}
                        isClearable={false}
                        controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                    />
                </div>
            </CardBody>
        </Card>
    )
}

export default SectionInfoCustomer
