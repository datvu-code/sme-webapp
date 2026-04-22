import { Formik } from 'formik';
import React from 'react';
import { useIntl } from 'react-intl';
import { useHistory } from 'react-router-dom';
import { useToasts } from 'react-toast-notifications';
import * as Yup from "yup";
import { RouterPrompt } from '../../../../components/RouterPrompt';
import { usePromotionContext } from './PromotionContext';
import PromotionBaseInfoSection from './section/base-info-section';
import PromotionConditionSection from './section/condition';
import PrmotionActionSection from './section/action';
import { useMutation } from '@apollo/client';
import { PREHANDLE_STATUS, get_create_promotion_actions_items, get_create_promotion_conditions_items, get_create_promotion_info, prepareForCreate } from './promotion-helper';
import mutate_mktSavePromotion from '../../../../graphql/mutate_mktSavePromotion';
import LoadingDialog from '../../ProductsStore/products-list-draf/dialog/LoadingDialog';
import { key_touched_range_time } from './promotion-script';
import { usePromotionScript } from './PromotionScript';


const Promotion = ({ initValues, loading, action = "create" }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts()
    const { promotionSchema, dataStore } = usePromotionContext()
    const { scripts } = usePromotionScript()
    const history = useHistory();

    const [savePromotion, { loading: loadingSavePromotion }] = useMutation(mutate_mktSavePromotion)

    const onSubmit = async (values) => {
        console.log(values, 'values')

        const promotion_actions_items = get_create_promotion_actions_items(values)
        const promotion_conditions_items = get_create_promotion_conditions_items(values)
        const promotion_info = get_create_promotion_info(values)

        const variables = {
            promotion_actions_items,
            promotion_conditions_items,
            promotion_info
        }
        
        console.log(variables, 'variables')

        savePromotion({
            variables: {
                promotion_actions_items,
                promotion_conditions_items,
                promotion_info
            }
        }).then(({ data }) => {
            const res = data?.mktSavePromotion;
            if (!!res?.success) {
                addToast(formatMessage({ defaultMessage: "{type} chương trình khuyến mãi UpS thành công" }, { type: scripts.isEdit ? "Lưu" : "Tạo" }), { appearance: "success" });
                history.push(`/marketing/promotion/edit-voucher/${data?.mktSavePromotion?.id}`)
            }
            else {
                addToast(res?.message || formatMessage({ defaultMessage: "{type} chương trình khuyến mãi UpS không thành công" }, { type: scripts.isEdit ? "Lưu" : "Tạo" }), { appearance: "error" });
            }
        })
    }

    return (
        <Formik
            initialValues={initValues}
            validationSchema={Yup.object().shape(promotionSchema)}
            enableReinitialize
        >
            {({ validateForm, handleSubmit, values, setErrors, setFieldValue }) => {
                const changed = values['__changed__'];
                return (<>
                    <LoadingDialog show={loading || loadingSavePromotion} />
                    <RouterPrompt
                        when={changed}
                        title={formatMessage({ defaultMessage: 'Bạn đang {type} chương trình khuyến mãi UpS. Mọi thông tin bạn tạo trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?' }, { type: scripts.isEdit ? "lưu" : "tạo" })}
                        cancelText={formatMessage({ defaultMessage: 'Không' })}
                        okText={formatMessage({ defaultMessage: 'Có, Thoát' })}
                        onOK={() => true}
                        onCancel={() => false}
                    />
                    <div className='d-flex flex-column'>
                        <PromotionBaseInfoSection />
                        <PromotionConditionSection dataStore={dataStore} />
                        <PrmotionActionSection dataStore={dataStore} />
                    </div>

                    <div className='d-flex justify-content-end pr-20 py-5 w-100' style={{ borderTop: "1px solid #C4C4C4" }}>
                        <button
                            className="btn border-primary text-primary ml-4"
                            role="button"
                            style={{ width: 150 }}
                            onClick={() => history.push(`/marketing/promotion/list`)}
                        >
                            {formatMessage({ defaultMessage: 'Huỷ bỏ' })}
                        </button>
                        {!scripts.isEditButDisable && <button
                            className="btn btn-primary ml-4"
                            role="button"
                            style={{ width: 150 }}
                            onClick={async () => {
                                const res = await prepareForCreate(validateForm, values, setErrors, handleSubmit);
                                if (res.length) {
                                    if (res.includes(PREHANDLE_STATUS.MISS_PRODUCT)) addToast(formatMessage({ defaultMessage: 'Vui lòng chọn sản phẩm' }), { appearance: 'error' })
                                    else if (res.includes(PREHANDLE_STATUS.MISS_CRM)) addToast(formatMessage({ defaultMessage: 'Vui lòng bổ sung thông tin khách hàng' }), { appearance: 'error' })
                                    else if (res.includes(PREHANDLE_STATUS.MISS_FIELD)) addToast(formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }), { appearance: 'error' })
                                    return;
                                }
                                setFieldValue(key_touched_range_time, true)
                                setFieldValue("__changed__", false)
                                onSubmit(values)
                            }}
                        >
                            {scripts.isEdit ? formatMessage({ defaultMessage: 'Lưu chương trình' }) : formatMessage({ defaultMessage: 'Tạo chương trình' })}
                        </button>}
                    </div>
                </>)
            }}
        </Formik>
    )
}

export default Promotion