import * as Yup from "yup";
import { useIntl } from "react-intl";

export const useGeneralInfoSchema = () => {
	const { formatMessage } = useIntl();

	return Yup.object().shape({
		name: Yup.string()
			.required(formatMessage({ defaultMessage: "Vui lòng nhập tên cửa hàng" }))
			.max(100, formatMessage({ defaultMessage: "Tên cửa hàng không được vượt quá 100 ký tự" }))
			.test(
				"not-whitespace",
				formatMessage({ defaultMessage: "Tên cửa hàng không được chỉ chứa khoảng trắng" }),
				(value) => !!value && value.trim().length > 0
			),
	});
};

