import React from 'react'
import { PROMOTION_SCRIPT } from './promotion-script'
import * as Yup from "yup"
import { MAX_CHAR_CODE, MAX_CHAR_NAME, TYPE_AMOUNT, TYPE_LIMIT, TYPE_ORDER, TYPE_PERCENTAGE } from './promotion-helper'

const usePromotionSchema = () => {
    const get_base_info_schema = () => {
        return {
            [PROMOTION_SCRIPT.name]: Yup.string().required('Vui lòng nhập tên chương trình')
                .max(MAX_CHAR_NAME, `Tên chương trình tối đa ${MAX_CHAR_NAME} ký tự.`),
            [PROMOTION_SCRIPT.code]: Yup.string().required('Vui lòng nhập mã giảm giá')
                .max(MAX_CHAR_CODE, `Mã giám giá tối đa ${MAX_CHAR_CODE} ký tự.`),
            [PROMOTION_SCRIPT.range_time]: Yup.array().nullable().required('Vui lòng nhập thời gian diễn ra')
        }
    }

    const get_condition_schema = () => {
        return {
            [PROMOTION_SCRIPT.cond_product_type]: Yup.string().nullable()
                .when(PROMOTION_SCRIPT.cond_product_type_enable, {
                    is: true,
                    then: Yup.string().nullable().required('Vui lòng chọn sản phẩm chính'),
                    otherwise: Yup.string().nullable().notRequired(),
                }),
            [PROMOTION_SCRIPT.cond_channel]: Yup.array().nullable()
                .when(PROMOTION_SCRIPT.cond_channel_enable, {
                    is: true,
                    then: Yup.array().nullable().required('Vui lòng chọn sàn'),
                    otherwise: Yup.array().nullable().notRequired(),
                }),
            [PROMOTION_SCRIPT.cond_store]: Yup.array().nullable()
                .when(PROMOTION_SCRIPT.cond_store_enable, {
                    is: true,
                    then: Yup.array().nullable().required('Vui lòng chọn gian hàng'),
                    otherwise: Yup.array().nullable().notRequired(),
                }),
            [PROMOTION_SCRIPT.cond_min_order_amount]: Yup.number().nullable()
                .when(PROMOTION_SCRIPT.cond_min_order_amount_enable, {
                    is: true,
                    then: Yup.number().nullable()
                        .required('Vui lòng nhập giá trị tối thiểu')
                        .min(1, 'Giá trị tối thiểu phải lớn hơn 0đ')
                        .max(120000000, 'Giá trị tối thiểu phải nhỏ hơn 120.000.000đ'),
                    otherwise: Yup.number().nullable().notRequired(),
                }),
            [PROMOTION_SCRIPT.cond_min_product_quantity]: Yup.number().nullable()
                .when(PROMOTION_SCRIPT.cond_min_product_quantity_enable, {
                    is: true,
                    then: Yup.number().nullable()
                        .required('Vui lòng nhập số lượng mua tối thiểu')
                        .min(1, 'Số lượng mua tối thiểu phải lớn hơn 0')
                        .max(9999, 'Số lượng mua tối thiểu phải nhỏ hơn 9999'),
                    otherwise: Yup.number().nullable().notRequired(),
                }),
        }
    }

    const get_action_schema = () => {
        return {
            [PROMOTION_SCRIPT.act_discount]: Yup.number().nullable()
                .when(PROMOTION_SCRIPT.act_type_apply, {
                    is: TYPE_ORDER,
                    then: Yup.number().
                        when(PROMOTION_SCRIPT.act_discount_type, {
                            is: TYPE_PERCENTAGE,
                            then: Yup.number().nullable()
                                .required('Vui lòng nhập giảm giá')
                                .min(1, 'Giảm giá phải lớn hơn 0%')
                                .max(100, 'Giảm giá phải nhỏ hơn 100%'),
                            otherwise: Yup.number().nullable()
                                .required('Vui lòng nhập giảm giá')
                                .min(1, 'Giảm giá phải lớn hơn 0đ')
                                .max(120000000, 'Giảm giá phải nhỏ hơn 120.000.000đ'),
                        }),
                    otherwise: Yup.number().nullable().notRequired(),
                }),
            [PROMOTION_SCRIPT.act_max_discount_price]: Yup.object().nullable()
                .when(PROMOTION_SCRIPT.act_discount_type, {
                    is: TYPE_PERCENTAGE,
                    then: Yup.object().nullable().required('Vui lòng chọn mức giảm tối đa'),
                    otherwise: Yup.object().nullable().notRequired()
                }),
            [PROMOTION_SCRIPT.act_max_discount_price_value]: Yup.number().nullable()
                .when(PROMOTION_SCRIPT.act_discount_type, {
                    is: TYPE_PERCENTAGE,
                    then: Yup.number().nullable()
                        .when(PROMOTION_SCRIPT.act_max_discount_price, (v) => {
                            if (v?.value == TYPE_LIMIT)
                                return Yup.number().nullable()
                                    .required("Vui lòng nhập mức giảm tối đa")
                                    .min(1, 'Mức giảm tối đa phải lớn hơn 0đ')
                                    .max(120000000, 'Mức giảm tối đa phải nhỏ hơn 120.000.000đ')
                            return Yup.number().nullable().notRequired()
                        }),
                    otherwise: Yup.number().nullable().notRequired()
                }),
        }
    }
    return {
        get_base_info_schema,
        get_action_schema,
        get_condition_schema
    }
}

export default usePromotionSchema