import * as Yup from "yup";
import { useIntl } from "react-intl";

export const useWebsiteConfigSchema = () => {
	const { formatMessage } = useIntl();

	const schema = Yup.object().shape({
		name: Yup.string()
			.required(formatMessage({ defaultMessage: "Vui lòng nhập tên cửa hàng" }))
			.max(100, formatMessage({ defaultMessage: "Tên cửa hàng không được vượt quá 100 ký tự" }))
			.test(
				"not-whitespace",
				formatMessage({ defaultMessage: "Tên cửa hàng không được chỉ chứa khoảng trắng" }),
				(value) => !!value && value.trim().length > 0
			),
		seoTitle: Yup.string().max(
			60,
			formatMessage({ defaultMessage: "Tiêu đề trang không được vượt quá 60 ký tự" })
		),
		seoDescription: Yup.string().max(
			160,
			formatMessage({ defaultMessage: "Mô tả Meta không được vượt quá 160 ký tự" })
		),
	});

	return schema;
};

