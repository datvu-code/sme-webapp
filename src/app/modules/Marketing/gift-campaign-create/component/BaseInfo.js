import React, { useMemo, useState } from 'react';
import { Field, useFormikContext } from 'formik';
import { useIntl } from 'react-intl';
import dayjs from 'dayjs';
import DateRangePicker from 'rsuite/DateRangePicker';
import { RadioGroup } from '../../../../../_metronic/_partials/controls/forms/RadioGroup';
import { Card, CardBody, InputVertical } from '../../../../../_metronic/_partials/controls';
import { SCRIPT_GIFT_CAMPAIGN } from '../scripts';
import { useGiftCampaignScript } from '../GiftCampaignScript';
import { RADIO_TYPE_PRODUCT } from '../constant';
import { ConfirmModal } from '../modal/Modals';
import { hasGiftCampaignSelectedData, resetGiftCampaignSelections, clearGiftCampaignChannelsAndStores } from '../helper';

const BaseInfo = () => {
    const { formatMessage } = useIntl();
    const { values, errors, setFieldValue, setFieldTouched } = useFormikContext();
    const { scripts } = useGiftCampaignScript();
    const [confirmObj, setConfirmObj] = useState(null);

    const [
        script_name,
        script_timeHappening,
        script_item_by_type,
        script_channel,
        script_store,
    ] = useMemo(() => {
        return [
            scripts[SCRIPT_GIFT_CAMPAIGN.name],
            scripts[SCRIPT_GIFT_CAMPAIGN.timeHappening],
            scripts[SCRIPT_GIFT_CAMPAIGN.item_by_type],
            scripts[SCRIPT_GIFT_CAMPAIGN.channel],
            scripts[SCRIPT_GIFT_CAMPAIGN.store],
        ];
    }, [scripts]);

    const handleTimeHappeningChange = (value) => {
        setFieldTouched(script_timeHappening.name, true, false);
        if (!value || !Array.isArray(value) || value.length !== 2 || !value[0] || !value[1]) {
            setFieldValue(script_timeHappening.name, []);
            return;
        }
        setFieldValue(script_timeHappening.name, value);
    };

    const applyItemTypeChange = (value) => {
        resetGiftCampaignSelections(setFieldValue);
        clearGiftCampaignChannelsAndStores(setFieldValue, {
            channelFieldName: script_channel?.name,
            storeFieldName: script_store?.name,
        });
        setFieldValue(script_item_by_type.name, value);
    };

    const handleItemTypeChange = (value) => {
        const currentValue = values[script_item_by_type.name];
        if (currentValue === value) return;

        if (hasGiftCampaignSelectedData(values)) {
            setConfirmObj({ value, oldValue: currentValue });
            return;
        }

        applyItemTypeChange(value);
    };

    const handleConfirmModal = (confirmed) => {
        if (confirmed && confirmObj) {
            applyItemTypeChange(confirmObj.value);
        } else if (confirmObj) {
            setFieldValue(script_item_by_type.name, confirmObj.oldValue);
        }
        setConfirmObj(null);
    };

    return (
        <>
            <Card>
                <CardBody>
                    <h3 style={{ fontSize: "16px", lineHeight: "42px", fontWeight: 700 }}>
                        {formatMessage({ defaultMessage: "THÔNG TIN CƠ BẢN" })}
                    </h3>

                    <div className="row pb-4 align-items-center">
                        <div className="col-2">
                            {script_name.label}
                            {script_name.required && <span style={{ color: 'red' }}>*</span>}
                        </div>
                        <div className='col-6'>
                            <Field
                                name={script_name.name}
                                component={InputVertical}
                                placeholder={script_name.placeholder}
                                disabled={script_name.disable}
                                required={script_name.required}
                                customFeedbackLabel={' '}
                                countChar
                                maxChar={120}
                            />
                        </div>
                    </div>
                    <div className="row pb-4 align-items-center">
                        <div className="col-2">
                            {script_timeHappening.label}
                            {script_timeHappening.required && <span style={{ color: 'red' }}>*</span>}
                        </div>
                        <div className='col-6'>
                            <DateRangePicker
                                name={script_timeHappening.name}
                                character={' - '}
                                className="custome__style__input__date"
                                format={'dd/MM/yyyy HH:mm'}
                                style={!!errors?.[script_timeHappening.name] ? { border: "1px solid #F5222D" } : {}}
                                onChange={handleTimeHappeningChange}
                                onClean={() => handleTimeHappeningChange([])}
                                onBlur={() => setFieldTouched(script_timeHappening.name, true, false)}
                                shouldDisableDate={(date) => {
                                    const unixDate = dayjs(date).unix();
                                    const today = dayjs().subtract(1, 'day').startOf('day').unix();
                                    return unixDate <= today;
                                }}
                                required={script_timeHappening.required}
                                value={values[script_timeHappening.name]}
                                disabled={script_timeHappening.disable || !!values['isEditButDisable']}
                                cleanable={!values['isEditButDisable']}
                                placeholder={formatMessage({ defaultMessage: "Chọn khoảng thời gian" })}
                                locale={{
                                    sunday: "CN",
                                    monday: "T2",
                                    tuesday: "T3",
                                    wednesday: "T4",
                                    thursday: "T5",
                                    friday: "T6",
                                    saturday: "T7",
                                    ok: formatMessage({ defaultMessage: "Đồng ý" }),
                                    today: formatMessage({ defaultMessage: "Hôm nay" }),
                                    yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
                                    hours: formatMessage({ defaultMessage: "Giờ" }),
                                    minutes: formatMessage({ defaultMessage: "Phút" }),
                                    seconds: formatMessage({ defaultMessage: "Giây" }),
                                    formattedMonthPattern: "MM/yyyy",
                                    formattedDayPattern: "dd/MM/yyyy",
                                    last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
                                }}
                            />
                            {!!errors?.[script_timeHappening.name] && (
                                <span style={{ fontSize: "11.7px", color: "#F5222D", display: "block" }}>
                                    {errors?.[script_timeHappening.name]}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="row pb-4 align-items-center">
                        <div className="col-2">
                            {script_item_by_type.label}
                            {script_item_by_type.required && <span style={{ color: 'red' }}>*</span>}
                        </div>
                        <div className='col-4' style={{ zIndex: 6 }}>
                            <Field
                                name={script_item_by_type.name}
                                component={RadioGroup}
                                className="mb-0"
                                value={values[script_item_by_type.name]}
                                customFeedbackLabel={" "}
                                options={RADIO_TYPE_PRODUCT}
                                disabled={script_item_by_type.disable || !!values['isEdit']}
                                onChangeOption={handleItemTypeChange}
                            />
                        </div>
                    </div>
                    {values?.text_status && (
                        <div className="row mt-3 py-2 align-items-center m-0">
                            <div className="col-2 px-0">
                                {formatMessage({ defaultMessage: "Trạng thái" })}
                            </div>
                            <div className='col-6' style={{ color: values?.color_status }}>
                                {values?.text_status}
                            </div>
                        </div>
                    )}
                </CardBody>
            </Card>
            {confirmObj && (
                <ConfirmModal
                    show={!!confirmObj}
                    onHide={handleConfirmModal}
                />
            )}
        </>
    );
};

export default BaseInfo;

