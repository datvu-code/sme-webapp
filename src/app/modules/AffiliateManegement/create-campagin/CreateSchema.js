import { createContext, useContext, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import * as Yup from "yup";

export function useGetCreateSchema() {
    const [validateSchema, setValidateSchema] = useState(null);
    const { formatMessage } = useIntl();

    useMemo(() => {
        let schema = {};

        schema['campaignName'] = Yup.string()
            .required(formatMessage({ defaultMessage: 'Vui lòng nhập tên chiến dịch' }))
            .max(50, formatMessage({ defaultMessage: 'Tên chiến dịch tối đa 50 ký tự' }))
            .test(
                'no-leading-trailing-spaces',
                formatMessage({ defaultMessage: 'Tên chiến dịch không được chứa dấu cách ở đầu và cuối' }),
                value => value?.trim().length === value?.length
            )
            .test(
                'no-double-spaces',
                formatMessage({ defaultMessage: 'Tên chiến dịch không được chứa 2 dấu cách liên tiếp' }),
                value => !(/\s\s+/g.test(value))
            );

        schema['commission'] = Yup.number().nullable()
            .typeError(formatMessage({ defaultMessage: 'Vui lòng nhập mức hoa hồng hợp lệ' }))
            .required(formatMessage({ defaultMessage: 'Vui lòng nhập mức hoa hồng' }))
            .min(1, formatMessage({ defaultMessage: 'Hoa hồng không được nhỏ hơn 1%' }))
            .max(50, formatMessage({ defaultMessage: 'Hoa hồng không được vượt quá 50%' }));

        schema['channels'] = Yup.object()
            .nullable()
            .typeError(formatMessage({ defaultMessage: 'Vui lòng chọn sàn' }))
            .required(formatMessage({ defaultMessage: 'Vui lòng chọn sàn' }))
            .shape({
                label: Yup.string()
                    .required(formatMessage({ defaultMessage: 'Tên kênh không được để trống' }))
            });

        schema['store'] = Yup.object()
            .nullable()
            .typeError(formatMessage({ defaultMessage: 'Vui lòng chọn gian hàng' }))
            .required(formatMessage({ defaultMessage: 'Vui lòng chọn gian hàng' }))
            .shape({
                label: Yup.string()
                    .required(formatMessage({ defaultMessage: 'Tên gian hàng không được để trống' }))
            });

        schema['startTime'] = Yup.date()
            .typeError(formatMessage({ defaultMessage: 'Vui lòng chọn ngày bắt đầu' }))
            .required(formatMessage({ defaultMessage: 'Vui lòng chọn ngày bắt đầu' }))
            .min(new Date(), formatMessage({ defaultMessage: 'Ngày bắt đầu phải lớn hơn thời gian hiện tại' }));

        schema['endTime'] = Yup.date()
            .nullable()
            .when('withoutEndTime', (withoutEndTime, schema) => {
                if (withoutEndTime) {
                    return schema.nullable();
                }

                return schema
                    .typeError(formatMessage({ defaultMessage: 'Vui lòng chọn ngày kết thúc' }))
                    .test(
                        'required-if-startTime-valid',
                        formatMessage({ defaultMessage: 'Vui lòng chọn ngày kết thúc' }),
                        function (value) {
                            const { startTime } = this.parent;
                            const isStartTimeValid = startTime && typeof startTime === 'object';
                            return !(isStartTimeValid && !value);
                        }
                    )
                    .test(
                        'is-after-startTime',
                        formatMessage({ defaultMessage: 'Ngày kết thúc phải sau ngày bắt đầu' }),
                        function (value) {
                            const { startTime } = this.parent;

                            const isStartTimeValid =
                                startTime &&
                                typeof startTime === 'object' &&
                                startTime instanceof Date &&
                                !isNaN(startTime.getTime());

                            const isEndTimeValid =
                                value &&
                                typeof value === 'object' &&
                                value instanceof Date &&
                                !isNaN(value.getTime());

                            if (!isStartTimeValid || !isEndTimeValid) return true;

                            return value > startTime;
                        }
                    );
            });

        schema['campaignType'] = Yup.string().required(formatMessage({ defaultMessage: 'Vui lòng chọn loại chiến dịch' }));

        schema['note'] = Yup.string()
            .max(150, formatMessage({ defaultMessage: 'Ghi chú tối đa 150 ký tự' }));

        schema['searchInfo'] = Yup.string()
            .max(100, formatMessage({ defaultMessage: 'Thông tin tìm kiếm tối đa 100 ký tự' }));

        schema['category'] = Yup.mixed().nullable();

        schema['displayedItems'] = Yup.array()
            .of(
                Yup.object().shape({
                    id: Yup.string().required(), // ID để xác định sản phẩm, bạn có thể thay kiểu cho phù hợp
                    commission: Yup.number()
                        .nullable()
                        .typeError(formatMessage({ defaultMessage: 'Vui lòng nhập mức hoa hồng hợp lệ' }))
                        .required(formatMessage({ defaultMessage: 'Vui lòng nhập mức hoa hồng cho sản phẩm' }))
                        .min(1, formatMessage({ defaultMessage: 'Hoa hồng không được nhỏ hơn 1%' }))
                        .max(50, formatMessage({ defaultMessage: 'Hoa hồng không được vượt quá 50%' }))
                })
            )
            .when('campaignType', {
                is: (val) => val === '0',
                then: Yup.array()
                    .min(1, formatMessage({ defaultMessage: 'Vui lòng chọn ít nhất một sản phẩm' })),
                otherwise: Yup.array().nullable(),
            });

        schema['selectedItems'] = Yup.array()

        setValidateSchema(Yup.object().shape(schema));
    }, [formatMessage]);

    return {
        validateSchema,
    };
}
