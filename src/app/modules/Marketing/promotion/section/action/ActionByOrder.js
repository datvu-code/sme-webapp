import { Field, useFormikContext } from 'formik';
import React, { useMemo } from 'react';
import { InputVertical } from '../../../../../../_metronic/_partials/controls';
import { ReSelectVertical } from '../../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import { usePromotionScript } from '../../PromotionScript';
import { OPTIONS_TYPE_LIMIT, TYPE_LIMIT, TYPE_PERCENTAGE } from '../../promotion-helper';
import { PROMOTION_SCRIPT } from '../../promotion-script';
import ItemAction from './ItemAction';

const ActionByOrder = () => {
    const { scripts } = usePromotionScript();
    const { values } = useFormikContext()
    const [
        script_act_discount,
        script_act_max_discount_price,
        script_act_max_discount_price_value
    ] = useMemo(() => {
        return [
            scripts[PROMOTION_SCRIPT.act_discount],
            scripts[PROMOTION_SCRIPT.act_max_discount_price],
            scripts[PROMOTION_SCRIPT.act_max_discount_price_value],
        ]
    }, [scripts])

    return (
        <>
            <ItemAction
                label={script_act_discount.label}
                required={script_act_discount.required}
                style
                field={<Field
                    name={script_act_discount.name}
                    component={InputVertical}
                    placeholder={script_act_discount.placeholder}
                    type="number"
                    customFeedbackLabel={' '}
                    addOnRight={values[PROMOTION_SCRIPT.act_discount_type] == TYPE_PERCENTAGE ? "%" : "đ"}
                    disabled={script_act_discount.disable}
                />} />
            {values[PROMOTION_SCRIPT.act_discount_type] == TYPE_PERCENTAGE && <ItemAction
                label={script_act_max_discount_price.label}
                required={script_act_max_discount_price.required}
                style
                field={<Field
                    name={script_act_max_discount_price.name}
                    component={ReSelectVertical}
                    placeholder={script_act_max_discount_price.placeholder}
                    isFormGroup={false}
                    options={OPTIONS_TYPE_LIMIT}
                    customFeedbackLabel={' '}
                    isDisabled={script_act_max_discount_price.disable}
                />}
                expandField={
                    values[script_act_max_discount_price.name]?.value == TYPE_LIMIT ?
                        <Field
                            name={script_act_max_discount_price_value.name}
                            component={InputVertical}
                            placeholder={script_act_max_discount_price_value.placeholder}
                            type="number"
                            addOnRight="đ"
                            customFeedbackLabel={' '}
                            disabled={script_act_max_discount_price_value.disable}
                        /> : <></>}
            />}
        </>
    )
}

export default ActionByOrder