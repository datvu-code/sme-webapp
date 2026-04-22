import { useCallback, useMemo } from "react";
import { useIntl } from "react-intl";
import { useGeneralInfoSchema } from "../schema/useGeneralInfoSchema";

export const useGeneralInfoForm = () => {
	const { formatMessage } = useIntl();
	const validationSchema = useGeneralInfoSchema();

	const initialValues = useMemo(
		() => ({
			name: "",
		}),
		[]
	);

	const handleSubmit = useCallback((values, helpers) => {
		// TODO: Gọi API lưu thông tin chung cửa hàng
		// eslint-disable-next-line no-console
		console.log("Submit general info:", values);
		helpers.setSubmitting(false);
	}, []);

	const title = formatMessage({ defaultMessage: "Thông tin chung" });
	const subtitle = formatMessage({
		defaultMessage: "Quản lý danh tính và tên thương hiệu của cửa hàng",
	});

	return {
		initialValues,
		validationSchema,
		handleSubmit,
		title,
		subtitle,
	};
};

