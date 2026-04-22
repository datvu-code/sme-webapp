import React from 'react';
import { Form, useFormikContext } from 'formik';
import { Card, CardBody } from '../../../../../_metronic/_partials/controls';
import { useIntl } from 'react-intl';
import dayjs from 'dayjs';

const FormStatus = () => {
    const { formatMessage } = useIntl();
    const { values, setFieldValue } = useFormikContext();

    const formatDateTime = (date) => {
        if (!date) return '';
        const hour = dayjs(date).hour();
        const minute = dayjs(date).minute();
        const period = hour >= 12 ? 'CH' : 'SA';
        return dayjs(date).format(`DD/MM/YYYY ${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')} ${period}`);
    };

    const getDisplayLabel = () => {
        if (values.scheduleDate && values.scheduleTime) {
            const dateTime = new Date(`${values.scheduleDate}T${values.scheduleTime}`);
            return formatMessage(
                { defaultMessage: 'Hiển thị ({date})' },
                { date: formatDateTime(dateTime) }
            );
        }
        return formatMessage({ defaultMessage: 'Hiển thị' });
    };

    return (
        <Card style={{ marginTop: 0 }}>
            <CardBody style={{ padding: '24px' }}>
                <Form>
                    <div>
                        <h3 style={{ fontWeight: 'bold', fontSize: '16px', marginBottom: '16px' }}>
                            {formatMessage({ defaultMessage: 'Hiển thị' })}
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                                <input
                                    type="radio"
                                    name="displayType"
                                    value="visible"
                                    checked={values.displayType !== 'hidden'}
                                    onChange={(e) => {
                                        setFieldValue('displayType', 'visible');
                                        setFieldValue('isVisibleInMenu', values.isVisibleInMenu !== undefined ? values.isVisibleInMenu : true);
                                        if (!values.scheduleDate || !values.scheduleTime) {
                                            const now = new Date();
                                            setFieldValue('scheduleDate', dayjs(now).format('YYYY-MM-DD'));
                                            setFieldValue('scheduleTime', dayjs(now).format('HH:mm'));
                                        }
                                    }}
                                    style={{ marginRight: '8px', cursor: 'pointer' }}
                                />
                                <span style={{ fontSize: '14px', color: '#072835' }}>
                                    {getDisplayLabel()}
                                </span>
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                                <input
                                    type="radio"
                                    name="displayType"
                                    value="hidden"
                                    checked={values.displayType === 'hidden'}
                                    onChange={(e) => {
                                        setFieldValue('displayType', 'hidden');
                                        setFieldValue('isVisibleInMenu', false);
                                    }}
                                    style={{ marginRight: '8px', cursor: 'pointer' }}
                                />
                                <span style={{ fontSize: '14px', color: '#072835' }}>
                                    {formatMessage({ defaultMessage: 'Ẩn' })}
                                </span>
                            </label>
                        </div>
                    </div>
                </Form>
            </CardBody>
        </Card>
    );
};

export default FormStatus;
