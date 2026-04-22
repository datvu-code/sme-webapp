import clsx from "clsx";
import React, { memo, useState, useMemo, useEffect, useRef, useCallback } from "react";
import { Button, ButtonToolbar, Overlay, OverlayTrigger, Popover } from "react-bootstrap";
import { useIntl } from "react-intl";
import * as Yup from "yup";
import NumberFormat from "react-number-format";

const EditableVertical = ({
	text,
	onConfirm,
	id,
	// onChange
}) => {
	const { formatMessage } = useIntl();
	const [show, setShow] = useState(false);
	const [valueRatio, setValueRatio] = useState(text || "");
	const [error, setError] = useState(null);
	const target = useRef(null);

	const yupSchema = useMemo(() => {
		let schema = {};
		schema = {
			ratio: Yup.number()
				.transform((value, originalValue) => {
					// Nếu người dùng xoá hết => trả về null
					return originalValue === "" ? null : value;
				})
                .required(formatMessage({defaultMessage: 'Vui lòng nhập tỉ lệ chuyển đổi'}))
                .nullable()
                .max(10000, formatMessage({ defaultMessage: "Tỷ lệ chuyển đổi tối đa là {number}" }, { number: 10000 }))
				.min(1, formatMessage({ defaultMessage: "Tỷ lệ chuyển đổi tối thiểu là {number}" }, { number: 1 }))
		};
		return Yup.object().shape(schema);
	}, []);

	const resetValue = useCallback(() => {
		setValueRatio(text);
		setError(null);
		setShow((prev) => !prev);
	}, [text]);
    console.log(show)

	return (
		<div className="d-flex justify-content-start align-items-center">
            <span onClick={resetValue} className="cursor-pointer" ref={target}>{!!text ? text : ""} XS</span>
			<ButtonToolbar>
				<Overlay rootClose onHide={resetValue} show={show} target={target.current} placement="right">
					<Popover>
						<Popover.Title className="p-3" as="h6">
							{formatMessage({ defaultMessage: "Cập nhật tỷ lệ chuyển đổi" })}
						</Popover.Title>
						<Popover.Content>
							<div className="d-flex justify-content-between" style={{ height: "30px" }}>
								<NumberFormat
									className={clsx(`form-control mr-2`, { ["border border-danger"]: !!error })}
									style={{ height: "30px" }}
									placeholder=""
									thousandSeparator={false}
									allowLeadingZeros={true}
									value={valueRatio}
									onBlur={() => {
										yupSchema
											.validate({
												ratio: valueRatio,
											})
											.then((value) => {
												setError(null);
											})
											.catch((error) => {
												setError(error?.message);
											});
									}}
									onValueChange={(value) => {
										setError(null);
										setValueRatio(value?.value);
									}}
								/>
								<Button
									variant="primary"
									size="sm"
									disabled={valueRatio?.length == 0 || !valueRatio}
									onClick={() => {
										yupSchema
											.validate({
												ratio: valueRatio,
											})
											.then((value) => {
												!!onConfirm &&
													onConfirm(
														{
															ratio: valueRatio,
															id,
														},
														() => {
															resetValue();
														},
                                                        'ratio'
													);
											})
											.catch((error) => {
												setError(error?.message);
											});
									}}
									className="mr-2 d-flex justify-content-center align-items-center"
								>
									<i className="fas fa-check p-0 icon-nm" />
								</Button>
								<Button variant="secondary" onClick={resetValue} size="sm" className="d-flex justify-content-center align-items-center">
									<i className="fas fa-times p-0 icon-nm" />
								</Button>
							</div>
							{!!error && (
								<span className="text-danger mt-2 d-block" style={{ maxWidth: "75%" }}>
									{error}
								</span>
							)}
						</Popover.Content>
					</Popover>
				</Overlay>
			</ButtonToolbar>
		</div>
	);
};

export default memo(EditableVertical);
