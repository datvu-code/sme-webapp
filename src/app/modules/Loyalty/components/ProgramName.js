import React, { Fragment } from 'react';
import { Field } from 'formik';
import Select from 'react-select';
import { useIntl } from 'react-intl';
import { Card, CardBody, CardHeader, Checkbox, InputVertical } from '../../../../_metronic/_partials/controls';
import LabelField from './LabelField';

const ProgramName = ({ values, isViewOnly = false }) => {
    const { formatMessage } = useIntl();

    return (
        <Card>
            <CardHeader title={formatMessage({ defaultMessage: 'Thông tin cơ bản' })} />
            <CardBody>
                <div className="my-2">
                    <LabelField required>
                        {formatMessage({ defaultMessage: 'Tên chương trình' })}
                    </LabelField>
                </div>
                <div style={{ maxWidth: '423px' }}>
                    <Field
                        name="campaignName"
                        component={InputVertical}
                        placeholder={formatMessage({ defaultMessage: 'VD: Khách hàng thân thiết' })}
                        required
                        disabled={isViewOnly}
                        countChar
                        maxChar={50}
                    />
                </div>
            </CardBody>
        </Card>
    );
};

export default ProgramName;
