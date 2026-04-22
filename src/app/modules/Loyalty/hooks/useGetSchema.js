import React from 'react';
import * as Yup from 'yup';
import { PROGRAM_TYPES, REGISTRATION } from '../const';

export const getValidationSchema = (type, values) => {
  const shape = {
    campaignName: Yup.string()
      .required('Vui lòng nhập tên chương trình tích điểm')
      .max(50, 'Tên chương trình không được vượt quá 50 ký tự')
      .test(
        'no-leading-trailing-spaces',
        'Tên chương trình không được có dấu cách ở đầu hoặc cuối',
        value => value === value?.trim()
      ),


    channel: Yup.array()
      .nullable()
      .min(1, 'Vui lòng chọn ít nhất một sàn')
      .of(Yup.object())
      .required('Vui lòng chọn sàn'),

    store: Yup.array()
      .nullable()
      .min(1, 'Vui lòng chọn ít nhất một gian hàng')
      .of(Yup.object())
      .required('Vui lòng chọn gian hàng'),

    startTime: Yup.date()
      .typeError('Ngày bắt đầu không hợp lệ')
      .nullable()
      .required('Vui lòng chọn ngày bắt đầu')
      .test(
        'is-future-time',
        'Ngày bắt đầu phải sau thời điểm hiện tại',
        function (value) {
          if (!value) return false;
          return value.getTime() > new Date().getTime();
        }
      ),

    endTime: Yup.date()
      .transform(function (value, originalValue) {
        const parsedDate = new Date(originalValue);
        return isNaN(parsedDate.getTime()) ? null : parsedDate;
      })
      .typeError('Ngày kết thúc không hợp lệ')
      .nullable()
      .when('withoutEndTime', {
        is: false,
        then: Yup.date()
          .required('Vui lòng chọn ngày kết thúc')
          .min(Yup.ref('startTime'), 'Ngày kết thúc phải sau ngày bắt đầu'),
        otherwise: Yup.date().nullable(),
      }),

    withoutEndTime: Yup.boolean(),
    applyWithOtherCampaigns: Yup.boolean(),
  };

  if (type === PROGRAM_TYPES.earn && values?.event?.code === REGISTRATION) {
    
    shape.points = Yup.number()
      .typeError('Vui lòng nhập điểm thưởng')
      .nullable()
      .when('event', {
        is: (event) => event?.code === REGISTRATION,
        then: Yup.number()
          .typeError('Vui lòng nhập điểm thưởng')
          .required('Vui lòng nhập điểm thưởng')
          .moreThan(0, 'Điểm thưởng phải lớn hơn 0')
          .max(1000000000, 'Điểm thưởng không được vượt quá 1 tỷ'),
        otherwise: Yup.number().nullable(),
      });
  }
  if (type === PROGRAM_TYPES.earn) {
    shape.unitPrice = Yup.number()
      .typeError('Số tiền chi tiêu phải là số')
      .nullable()
      .when('event', {
        is: (event) => event?.code === REGISTRATION,
        then: Yup.number().nullable(),
        otherwise: Yup.number()
          .typeError('Số tiền chi tiêu phải là số')
          .required('Vui lòng nhập số tiền chi tiêu')
          .moreThan(0, 'Số tiền chi tiêu phải lớn hơn 0')
          .max(1000000000, 'Số tiền chi tiêu quá lớn')
      });
      shape.event = Yup.object()
      .nullable()
      .required('Vui lòng chọn loại chương trình');
  }
  if (type === PROGRAM_TYPES.earn) {
    shape.unitPrice = Yup.number()
      .typeError("Số tiền chi tiêu phải là số")
      .nullable()
      .when("event", {
        is: (event) => event?.code === REGISTRATION,
        then: Yup.number().nullable(),
        otherwise: Yup.number()
          .typeError("Số tiền chi tiêu phải là số")
          .required("Vui lòng nhập số tiền chi tiêu")
          .moreThan(0, "Số tiền chi tiêu phải lớn hơn 0")
          .max(1000000000, "Số tiền chi tiêu quá lớn"),
      });
  }
  if (type === PROGRAM_TYPES.earn && values?.event?.value !== 2 && values?.isEnableRank) {
    shape.levels = Yup.array()
      .of(
        Yup.object().shape({
          multiplier: Yup.number()
            .typeError("Hệ số nhân phải là số nguyên dương")
            .required("Vui lòng nhập hệ số nhân")
            .min(1, "Hệ số nhân phải lớn hơn hoặc bằng 1"),
        })
      )
      .required("Vui lòng nhập tỷ lệ quy đổi")
      .test(
        "valid-multipliers",
        "Danh sách hệ số nhân không hợp lệ",
        function (levels) {
          const { unitPrice } = this.parent;

          if (!unitPrice && levels?.some((l) => l.multiplier)) {
            return this.createError({
              message:
                "Vui lòng nhập tỷ lệ tích điểm để thiết lập hệ số nhân",
            });
          }

          if (!Array.isArray(levels)) return true;

          if (levels[0] && levels[0].multiplier !== 1) {
            return this.createError({
              path: `levels[0].multiplier`,
              message: "Hệ số nhân của hạng thấp nhất phải là 1",
            });
          }

          for (let i = 1; i < levels.length; i++) {
            const prev = levels[i - 1]?.multiplier;
            const curr = levels[i]?.multiplier;

            if (curr <= prev) {
              return this.createError({
                path: `levels[${i}].multiplier`,
                message: `Hệ số nhân phải tăng dần theo cấp độ hạng`,
              });
            }
          }

          const multipliers = levels.map((l) => l.multiplier);
          const set = new Set(multipliers);
          if (set.size !== multipliers.length) {
            return this.createError({
              message: "Hệ số nhân giữa các hạng không được trùng nhau",
            });
          }

          return true;
        }
      );
  }

  if (type === PROGRAM_TYPES.redeem) {
    shape.minimumValue = Yup.number()
      .typeError('Vui lòng nhập giá trị đơn hàng tối thiểu')
      // .required('Vui lòng nhập giá trị đơn hàng tối thiểu')
      .nullable()
      .min(0, 'Giá trị đơn hàng tối thiểu phải lớn hơn 0')
      .max(1000000000, 'Giá trị đơn hàng tối thiểu không được vượt quá 1 tỷ');

    shape.exchangePercentage = Yup.number()
      .typeError('Vui lòng nhập giá trị quy đổi tối đa')
      .nullable()
      // .required('Vui lòng nhập giá trị quy đổi tối đa')
      .moreThan(0, 'Giá trị quy đổi phải lớn hơn 0')
      .max(100, 'Giá trị quy đổi không được vượt quá 100%');
  }

  return Yup.object().shape(shape);
};

// Backward-compatible hook wrapper
const useGetSchema = (type, values) => {
  const validationSchema = getValidationSchema(type, values);
  return { validationSchema };
};

export default useGetSchema;
