import { useCallback, useMemo } from "react";
import { useIntl } from "react-intl";
import { useSeoSchema } from "../schema/useSeoSchema";

export const useSeoForm = () => {
	const { formatMessage } = useIntl();
	const validationSchema = useSeoSchema();

	const initialValues = useMemo(
		() => ({
			seoTitle: "",
			seoDescription: "",
		}),
		[]
	);

	const handleSubmit = useCallback((values, helpers) => {
		// TODO: Gọi API lưu cấu hình SEO
		// eslint-disable-next-line no-console
		console.log("Submit SEO config:", values);
		helpers.setSubmitting(false);
	}, []);

	const title = formatMessage({ defaultMessage: "Tối ưu SEO" });
	const subtitle = formatMessage({
		defaultMessage: "Tối ưu cách cửa hàng hiển thị trên những công cụ tìm kiếm",
	});

	return {
		initialValues,
		validationSchema,
		handleSubmit,
		title,
		subtitle,
	};
};

