import * as Yup from "yup";
import { useIntl } from "react-intl";

export const useSeoSchema = () => {
	const { formatMessage } = useIntl();

	return Yup.object().shape({
		seoTitle: Yup.string().max(
			60,
			formatMessage({ defaultMessage: "Tiêu đề trang không được vượt quá 60 ký tự" })
		),
		seoDescription: Yup.string().max(
			160,
			formatMessage({ defaultMessage: "Mô tả Meta không được vượt quá 160 ký tự" })
		),
	});
};

