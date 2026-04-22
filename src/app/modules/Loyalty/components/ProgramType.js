import React, { Fragment } from 'react';
import { Field } from 'formik';
import Select from 'react-select';
import { useIntl } from 'react-intl';
import { Card, CardBody, CardHeader, Checkbox, InputVertical } from '../../../../_metronic/_partials/controls';
import LabelField from './LabelField';
import { EVENT_OPTIONS, REGISTRATION } from '../const';
import { values } from 'lodash';
import ProgramRegistration from './ProgramRegistration';

const ProgramType = ({ errors, setFieldValue, setFieldTouched, touched, values, isViewOnly = false }) => {
    const { formatMessage } = useIntl();

    const TypeView = [
        {
            title: formatMessage({ defaultMessage: 'Sự kiện kích hoạt' }),
            body: <Fragment>
                <div className="my-2">
                    <LabelField>
                        {formatMessage({ defaultMessage: 'Chọn sự kiện của khách hàng để kích hoạt tích điểm' })}
                    </LabelField>
                </div>
                <div style={{ maxWidth: '423px' }}>
                    <Field
                        name="event"
                        component={Select}
                        options={EVENT_OPTIONS}
                        value={values?.event}
                        isDisabled={isViewOnly}
                        placeholder={formatMessage({ defaultMessage: 'Chọn sự kiện' })}
                        onChange={(option) => {
                            setFieldValue("event", option);
                            setFieldTouched("event", true, false);
                        }}
                        onBlur={() => setFieldTouched("event", true, false)}
                        isClearable
                        required
                    />

                    {errors?.event && touched?.event && (
                        <div className="fv-plugins-message-container">
                            <div className="fv-help-block">
                                <span style={{ color: "red" }}>{errors?.event}</span>
                            </div>
                        </div>
                    )}
                </div>
            </Fragment>
        },
        ...(values?.event?.code === REGISTRATION ? [{
            title: formatMessage({ defaultMessage: 'Đăng ký tài khoản thành công' }),
            body: <ProgramRegistration values={values} isViewOnly={isViewOnly} />
        }] : [])
    ]

    return (
        <Fragment>
            {
                TypeView.map((view, index) => {
                    return <Card key={index}>
                        <CardHeader title={view.title} />
                        <CardBody>
                            {view.body}
                        </CardBody>
                    </Card>
                })
            }
        </Fragment>
    );
};

export default ProgramType;
