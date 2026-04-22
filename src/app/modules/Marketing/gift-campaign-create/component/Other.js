import { useFormikContext } from 'formik';
import React, { useMemo } from 'react';
import { useIntl } from 'react-intl';
import { Card, CardBody, Checkbox } from '../../../../../_metronic/_partials/controls';
import { GIFT_COMBINE_OPTIONS } from '../constant';
import { useGiftCampaignScript } from '../GiftCampaignScript';
import { SCRIPT_GIFT_CAMPAIGN } from '../scripts';

const Other = () => {
    const { setFieldValue, values } = useFormikContext()
    const { formatMessage } = useIntl()

    const { scripts } = useGiftCampaignScript()

    const [script_check_other] = useMemo(() => {
        return [scripts[SCRIPT_GIFT_CAMPAIGN.check_other]]
    }, [scripts])

    return (
        <Card>
            <CardBody>
                <h3 style={{ fontSize: "16px", lineHeight: "42px", fontWeight: 700 }}>
                    {formatMessage({ defaultMessage: "CÀI ĐẶT KHÁC" })}
                </h3>
                {GIFT_COMBINE_OPTIONS.map((op, idx) => {
                    return <div key={idx} className='d-flex align-items-center mt-3 ml-4'>
                        <Checkbox
                            isSelected={values[script_check_other.name]?.includes(op.value)}
                            disabled={!!values['isEditButDisable'] || script_check_other.disable}
                            onChange={(e) => {
                                if (!!e.target.checked)
                                    setFieldValue(script_check_other.name, [...values[script_check_other.name], op.value])
                                else setFieldValue(script_check_other.name, values[script_check_other.name]?.filter(c => c != op.value))
                            }}
                        />
                        {op.label}
                    </div>
                })}
            </CardBody>
        </Card>
    )
}

export default Other