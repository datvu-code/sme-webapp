import * as Yup from "yup";

const PATTERN_URL = /((([A-Za-z]{3,9}:(?:\/\/)?)(?:[-;:&=\+\$,\w]+@)?[A-Za-z0-9.-]+|(?:www.|[-;:&=\+\$,\w]+@)[A-Za-z0-9.-]+)((?:\/[\+~%\/.\w-_]*)?\??(?:[-\+=&;%@.\w_]*)#?(?:[\w]*))?)/;

export const RETURN_TYPES = [
  {
    value: 1,
    label: "Sản phẩm",
  },
  {
    value: 2,
    label: "Xử lý đơn hàng",
  },
  {
    value: 3,
    label: "Đơn vị vận chuyển",
  },
  {
    value: 4,
    label: "Người mua",
  },
];

export const orderFormSchema = Yup.object().shape({
  note: Yup.string()
    .notRequired()
    .max(255, "Ghi chú tối đa 255 ký tự")
    .nullable(),

  urlVideo: Yup.string()
    .notRequired()
    .nullable()
    .test(
      "url",
      "Vui lòng nhập đúng định dạng",
      (v) => !v || PATTERN_URL.test(v)
    ),
});

export const validationOrderFormSchema = orderFormSchema;
