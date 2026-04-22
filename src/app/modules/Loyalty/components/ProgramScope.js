import React, { Fragment, useEffect } from 'react'
import { Card, CardBody, CardHeader, Checkbox } from '../../../../_metronic/_partials/controls';
import LabelField from './LabelField';
import SectionHeading from './SectionHeader';
import { Field } from 'formik';
import { Divider } from '@material-ui/core';
import Select from 'react-select';
import DatePicker from "rsuite/DatePicker";
import useGetStore from '../hooks/useGetStore';
import makeAnimated from 'react-select/animated';
import { useIntl } from 'react-intl';

const ProgramScope = ({ errors, touched, setFieldValue, setFieldTouched, values, isViewOnly = false }) => {
    const { channels, stores } = useGetStore(values);
    const { formatMessage } = useIntl();
    const animatedComponents = makeAnimated();

    useEffect(() => {
        if (!values) return

        if (!values?.channel || values?.channel.length === 0) {
            setFieldValue('store', [])
            return;
        }

        const newSelectedStoreList = values?.store?.filter((store) => {
            return values.channel.some((channel) => {
                return channel?.code === store?.channel
            })
        })

        setFieldValue('store', newSelectedStoreList)
    }, [values?.channel])

    return <Fragment>
        <Card>
            <CardHeader title={formatMessage({ defaultMessage: 'Điều kiện chương trình' })} />
            <CardBody>
                <div className="mb-5 d-flex flex-column w-100 justify-content-between" style={{ maxWidth: '423px', gap: '16px' }}>
                    <div>
                        <div className="my-2">
                            <LabelField required>{formatMessage({ defaultMessage: 'Sàn' })}</LabelField>
                        </div>
                        <div style={{ width: '620px' }}>
                            <Field
                                name="channel"
                                component={Select}
                                options={channels}
                                required
                                components={animatedComponents}
                                isMulti
                                isDisabled={isViewOnly}
                                value={values?.channel}
                                onChange={(currentValue) => {
                                    if (currentValue?.some((o) => o.code === 'all')) {
                                        setFieldValue('channel', channels.filter((channel) => channel.code !== 'all'));
                                        setFieldTouched('channel', true, false);
                                        return;
                                    }
                                    setFieldValue('channel', currentValue);
                                    setFieldTouched('channel', true, false);
                                }}
                                onBlur={() => setFieldTouched('channel', true, false)}
                                placeholder={formatMessage({ defaultMessage: 'Lựa chọn sàn' })}
                                // isClearable
                                label={formatMessage({ defaultMessage: 'Chọn sàn' })}
                                formatOptionLabel={(option) => (
                                    <div>
                                        {option.logo && <img src={option.logo} style={{ width: 20, height: 20, marginRight: 8 }} />}
                                        {option.label}
                                    </div>
                                )}
                            />
                            {errors?.channel && touched?.channel && (
                                <div className="fv-plugins-message-container">
                                    <div className="fv-help-block">
                                        <span style={{ color: 'red' }}>{errors?.channel}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div>
                        <div className="my-2">
                            <LabelField required>{formatMessage({ defaultMessage: 'Gian hàng' })}</LabelField>
                        </div>
                        <div style={{ width: '620px' }}>
                            <Field
                                name="store"
                                component={Select}
                                options={stores}
                                required
                                components={animatedComponents}
                                isMulti
                                isDisabled={isViewOnly}
                                value={values?.store}
                                onChange={(currentValue) => {
                                    if (currentValue?.some((o) => o.code === 'all')) {
                                        setFieldValue('store', stores.filter((store) => store.code !== 'all'));
                                        setFieldTouched('store', true, false);
                                        return;
                                    }
                                    setFieldValue('store', currentValue);
                                    setFieldTouched('store', true, false);
                                }}
                                onBlur={() => setFieldTouched('store', true, false)}
                                placeholder={formatMessage({ defaultMessage: 'Lựa chọn gian hàng' })}
                                // isClearable
                                label={formatMessage({ defaultMessage: 'Chọn gian hàng' })}
                                formatOptionLabel={(option) => (
                                    <div>
                                        {option.logo && <img src={option.logo} style={{ width: 20, height: 20, marginRight: 8 }} />}
                                        {option.label}
                                    </div>
                                )}
                            />
                            {errors?.store && touched?.store && (
                                <div className="fv-plugins-message-container">
                                    <div className="fv-help-block">
                                        <span style={{ color: 'red' }}>{errors?.store}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <Divider className="mt-8 mb-2" />

                <SectionHeading title={formatMessage({ defaultMessage: 'Thời gian có hiệu lực' })} uppercase showDivider={false} fontSize={14} style={{ margin: '8px 0' }} />

                <div className="d-flex flex-row align-items-start" style={{ gap: '30px', marginTop: '8px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '200px' }}>
                        <LabelField required>{formatMessage({ defaultMessage: 'Chọn ngày bắt đầu' })}</LabelField>
                        <Field
                            name="startTime"
                            format="dd/MM/yyyy HH:mm"
                            component={DatePicker}
                            // editable={false}
                            value={values?.startTime}
                            required
                            disabled={isViewOnly}
                            onChange={(value) => {
                                setFieldValue('startTime', value || null);
                                setFieldTouched('startTime', true, false);
                            }}
                            onBlur={() => setFieldTouched('startTime', true, false)}
                            onClean={() => setFieldValue('startTime', null)}
                            placeholder={formatMessage({ defaultMessage: 'Chọn thời gian bắt đầu' })}
                            className="custome__style__input__date w-full"
                        />
                        {errors?.startTime && touched?.startTime && (
                            <div className="fv-plugins-message-container">
                                <div className="fv-help-block">
                                    <span style={{ color: 'red' }}>{errors?.startTime}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '200px' }}>
                        <LabelField required={!values?.withoutEndTime}>{formatMessage({ defaultMessage: 'Chọn ngày kết thúc' })}</LabelField>
                        <Field
                            name="endTime"
                            format="dd/MM/yyyy HH:mm"
                            value={values?.endTime}
                            component={DatePicker}
                            required
                            disabled={!!values?.withoutEndTime || isViewOnly}
                            onChange={(value) => {
                                setFieldValue('endTime', value || null);
                                setFieldTouched('endTime', true, false);
                            }}
                            onBlur={() => setFieldTouched('endTime', true, false)}
                            onClean={() => setFieldValue('endTime', null)}
                            placeholder={formatMessage({ defaultMessage: 'Chọn thời gian kết thúc' })}
                            style={{ minWidth: '200px' }}
                            className="custome__style__input__date w-full"
                        />
                        {errors?.endTime && touched?.endTime && !values.withoutEndTime && (
                            <div className="fv-plugins-message-container">
                                <div className="fv-help-block">
                                    <span style={{ color: 'red' }}>{errors?.endTime}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-12 d-flex flex-row align-items-start">
                        <Checkbox
                            name="withoutEndTime"
                            inputProps={{ 'aria-label': 'checkbox' }}
                            size="checkbox-md"
                            disabled={isViewOnly}
                            isSelected={!!values?.withoutEndTime}
                            onChange={(e) => {
                                setFieldValue("withoutEndTime", !!e.target.checked)
                                if (e.target.checked) {
                                    setFieldValue("endTime", null)
                                } else {
                                    setFieldValue("endTime", values?.endTime)
                                }
                            }}
                        />
                        <span style={{ height: 'fit-content' }}>
                            {formatMessage({ defaultMessage: 'Không có ngày kết thúc' })}
                        </span>
                    </div>
                </div>
            </CardBody>
        </Card>

        {/* <Card>
            <CardHeader title={formatMessage({ defaultMessage: 'Cài đặt khác' })} />
            <CardBody>
                <div className="d-flex flex-row " style={{ gap: '8px' }}>
                    <Checkbox name="applyWithOtherCampaigns"
                        inputProps={{ 'aria-label': 'checkbox' }}
                        size="checkbox-md"
                        checked={values.applyWithOtherCampaigns}
                        onChange={() => setFieldValue('applyWithOtherCampaigns', !values.applyWithOtherCampaigns)}
                    />
                    <LabelField noBottom>
                        {formatMessage({ defaultMessage: 'Áp dụng đồng thời với các chương trình khác' })}
                    </LabelField>
                </div>
            </CardBody>
        </Card> */}
    </Fragment>

}

export default ProgramScope