import React from 'react';
import { Formik } from 'formik';
import { useIntl } from 'react-intl';
import { useHistory } from "react-router-dom";
import { useToasts } from 'react-toast-notifications';
import * as Yup from "yup";

import { PREHANDLE_STATUS } from './constant';
import { get_create_gift_campaign_actions_items, get_create_gift_campaign_conditions_items, get_create_gift_campaign_info, prepareForCreate } from './helper';
import { LoadingDialog } from '../../../../_metronic/_partials/controls';
import Condition from './component/Condition';
import Action from './component/Action';
import BaseInfo from './component/BaseInfo';
import { RouterPrompt } from '../../../../components/RouterPrompt';
import { useGiftCampaignContext } from './GiftCampaignContext';
import Other from './component/Other';

const GiftContainer = ({ initialValues, action = 'create', loading, isCopy = false }) => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const { addToast } = useToasts();

    const {
        giftSchema,
        dataStore,
        giftMutations,
    } = useGiftCampaignContext();

    const {
        createGiftCampaign
    } = giftMutations;

    const handleCreateGift = async (values) => {
        try {
            console.log(values, 'values')

            const promotion_info = get_create_gift_campaign_info(values)
            const promotion_actions_items = get_create_gift_campaign_actions_items(values)
            const promotion_conditions_items = get_create_gift_campaign_conditions_items(values)

            const variables = {
                promotion_actions_items,
                promotion_conditions_items,
                promotion_info
            }

            console.log(variables, 'variables for create gift campaign')

            const { data } = await createGiftCampaign({ variables: variables });

            if (data?.mktSavePromotion?.success == true) {
                addToast(
                    formatMessage({ defaultMessage: "{action} chương trình quà tặng thành công" }, { action: action == 'create' ? 'Tạo' : 'Sửa' }),
                    { appearance: 'success' }
                );
                history.push(`/marketing/promotion/list`);
            } else {
                addToast(
                    data?.mktSavePromotion?.message ||
                    formatMessage({ defaultMessage: "{action} chương trình quà tặng thất bại" }, { action: action == 'create' ? 'Tạo' : 'Sửa' }),
                    { appearance: 'error' }
                );
            }
        } catch (error) {
            console.error(error);
            addToast(
                formatMessage({ defaultMessage: "{action} chương trình quà tặng thất bại" }, { action: action == 'create' ? 'Tạo' : 'Sửa' }),
                { appearance: 'error' }
            );
        }
    };

    const handleSubmit = async (values, { validateForm, setErrors, setFieldValue, setTouched, touched }) => {
        setFieldValue("__changed__", false);
        const res = await prepareForCreate(
            validateForm,
            values,
            setErrors,
            touched,
            setTouched,
            () => { }
        );

        if (res.length) {
            if (res.includes(PREHANDLE_STATUS.MISS_PRODUCT)) {
                addToast(
                    formatMessage({ defaultMessage: 'Vui lòng chọn sản phẩm chính' }),
                    { appearance: 'error' }
                );
            }
            if (res.includes(PREHANDLE_STATUS.MISS_CRM)) {
                addToast(
                    formatMessage({ defaultMessage: 'Vui lòng chọn khách hàng' }),
                    { appearance: 'error' }
                );
            }
            if (res.includes(PREHANDLE_STATUS.MISS_FIELD)) {
                addToast(
                    formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }),
                    { appearance: 'error' }
                );
            }
            return;
        }

        await handleCreateGift(values);
    };

    return (
        <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={Yup.object().shape(giftSchema)}
        >
            {({ values, validateForm, setErrors, setFieldValue, setTouched, touched }) => {
                const changed = values['__changed__'];
                return (
                    <>
                        <LoadingDialog show={loading} />
                        <RouterPrompt
                            when={changed}
                            title={formatMessage({
                                defaultMessage: 'Bạn đang tạo chương trình khuyến mãi tặng quà. Mọi thông tin bạn tạo trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?'
                            })}
                            cancelText={formatMessage({ defaultMessage: 'Không' })}
                            okText={formatMessage({ defaultMessage: 'Có, Thoát' })}
                            onOK={() => true}
                            onCancel={() => false}
                        />
                        <div>
                            <BaseInfo />
                            <Condition dataStore={dataStore} />
                            <Action dataStore={dataStore} />
                            <Other />

                            <div className='mt-10 d-flex justify-content-end w-100'>
                                <button
                                    type="button"
                                    onClick={() => history.push(`/marketing/promotion/list`)}
                                    className="btn btn-secondary mr-4"
                                    style={{ width: 120 }}
                                >
                                  { action == 'detail' ? formatMessage({ defaultMessage: 'Thoát' }) : formatMessage({ defaultMessage: 'Huỷ bỏ' })}
                                </button>

                                {action != 'detail' && <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => handleSubmit(values, {
                                        validateForm,
                                        setErrors,
                                        setFieldValue,
                                        setTouched,
                                        touched
                                    })}
                                >
                                    {/* {formatMessage({ defaultMessage: '{action} chương trình quà tặng' }, { action: action == 'create' ? 'Tạo' : 'Sửa' })} */}
                                    {action == 'create' ? formatMessage({ defaultMessage: 'Tạo chương trình' }) : formatMessage({ defaultMessage: 'Lưu chương trình' })}
                                </button>}
                            </div>
                        </div>
                    </>
                );
            }}
        </Formik>
    );
};

export default GiftContainer;