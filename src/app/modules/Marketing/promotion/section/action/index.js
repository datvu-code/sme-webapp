import React, { useMemo } from 'react'
import { Card, CardBody } from '../../../../../../_metronic/_partials/controls'
import { useIntl } from 'react-intl';
import { usePromotionScript } from '../../PromotionScript';
import { PROMOTION_SCRIPT } from '../../promotion-script';
import { RadioGroup } from '../../../../../../_metronic/_partials/controls/forms/RadioGroup';
import { ACT_DISCOUNT_TYPE, ACT_DISPLAY_MODE, ACT_TYPE_APPLY, TYPE_ORDER, TYPE_PRODUCT } from '../../promotion-helper';
import { Field, useFormikContext } from 'formik';
import ActionByProduct from './ActionByProduct';
import ActionByOrder from './ActionByOrder';
import ItemAction from './ItemAction';

const PrmotionActionSection = ({ dataStore }) => {
    const { formatMessage } = useIntl();
    const { scripts } = usePromotionScript();
    const { values, setFieldValue } = useFormikContext()
    const [
        script_act_type_apply,
        script_act_discount_type,
        script_act_display_mode,
    ] = useMemo(() => {
        return [
            scripts[PROMOTION_SCRIPT.act_type_apply],
            scripts[PROMOTION_SCRIPT.act_discount_type],
            scripts[PROMOTION_SCRIPT.act_display_mode]
        ]
    }, [scripts])

    return (
        <Card>
            <CardBody>
                <h3 style={{ fontSize: "16px", lineHeight: "42px", fontWeight: 700 }}>
                    {formatMessage({ defaultMessage: "THỰC HIỆN HÀNH ĐỘNG", })}
                </h3>
                <ItemAction
                    label={script_act_type_apply.label}
                    required={script_act_type_apply.required}
                    field={<Field name={script_act_type_apply.name}
                        component={RadioGroup}
                        className="mb-0"
                        customFeedbackLabel={" "}
                        options={ACT_TYPE_APPLY}
                        disabled={script_act_type_apply.disable}
                        onChangeOption={(value) => {
                            setFieldValue(script_act_type_apply.name, value)
                        }}
                    />}
                />

                <ItemAction
                    label={script_act_discount_type.label}
                    required={script_act_discount_type.required}
                    field={<Field name={script_act_discount_type.name}
                        component={RadioGroup}
                        className="mb-0"
                        customFeedbackLabel={" "}
                        options={ACT_DISCOUNT_TYPE}
                        disabled={script_act_discount_type.disable}
                        onChangeOption={(value) => {
                            setFieldValue(script_act_discount_type.name, value)
                        }}
                    />}
                />

                <ItemAction
                    label={script_act_display_mode.label}
                    required={script_act_display_mode.required}
                    field={<Field name={script_act_display_mode.name}
                        component={RadioGroup}
                        className="mb-0"
                        customFeedbackLabel={" "}
                        options={ACT_DISPLAY_MODE}
                        disabled={script_act_display_mode.disable}
                        onChangeOption={(value) => {
                            setFieldValue(script_act_display_mode.name, value)
                        }}
                    />}
                />

                {values[script_act_type_apply.name] == TYPE_PRODUCT && <ActionByProduct dataStore={dataStore} />}
                {values[script_act_type_apply.name] == TYPE_ORDER && <ActionByOrder />}
            </CardBody>
        </Card>
    )
}

export default PrmotionActionSection