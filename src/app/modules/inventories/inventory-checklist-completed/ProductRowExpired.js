import { Field, useFormikContext } from "formik";
import React, { memo, useMemo, useCallback, Fragment } from "react";

import { Link, useHistory, useLocation } from "react-router-dom";
import InfoProduct from "../../../../components/InfoProduct";
import { formatNumberToCurrency } from "../../../../utils";
import { TextArea, InputVerticalWithIncrease } from "../../../../_metronic/_partials/controls";
import { useIntl } from "react-intl";
import dayjs from "dayjs";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";

const InventoryChecklistRowExpired = ({ product, rowSpan }) => {
	const { values } = useFormikContext();
	const { formatMessage } = useIntl();
	let hasAttribute = product?.variant?.attributes?.length > 0; // variants.length > 0 && variants[0].attributes.length > 0;
	const imgAssets = useMemo(() => {
		if (!!product?.variant?.assets[0] && product?.variant?.assets[0].asset_url) {
			return product?.variant?.assets[0];
		}
		return null; //product?.product?.sme_catalog_product_assets[0]
	}, [product]);

	const _attributes = useMemo(() => {
		let attributes = [];
		if (product?.variant?.attributes && product?.variant?.attributes.length > 0) {
			for (let index = 0; index < product?.variant?.attributes.length; index++) {
				const element = product?.variant?.attributes[index];
				attributes.push(`${element?.value?.name}`);
			}
			return attributes.join(" - ");
		}
		return null;
	}, [product]);

	const _lechText = useMemo(() => {
		if (values[`stock-${product.id}-qty`] == undefined) return <td className="text-center">--</td>;
		if (values[`stock-${product.id}-qty`] > product.stock_actual)
			return (
				<td className="text-center" style={{ color: "#0ADC70", fontWeight: "bold" }}>
					{`+${formatNumberToCurrency(values[`stock-${product.id}-qty`] - product.stock_actual)}`}
				</td>
			);
		if (values[`stock-${product.id}-qty`] < product.stock_actual)
			return (
				<td className="text-center" style={{ color: "#FF2A2D", fontWeight: "bold" }}>
					{`${formatNumberToCurrency(values[`stock-${product.id}-qty`] - product.stock_actual)}`}
				</td>
			);
		return (
			<td className="text-center" style={{ fontWeight: "bold" }}>
				0
			</td>
		);
	}, [product, values[`stock-${product.id}-qty`]]);
	console.log(rowSpan)
	return (
		<Fragment>
			<tr>
				{rowSpan > 0 && (
					<td rowSpan={rowSpan}>
						<div style={{ verticalAlign: "top", display: "flex", flexDirection: "row", marginBottom: 16 }}>
							<Link to={!hasAttribute ? `/products/edit/${product?.product_id}` : `/products/stocks/detail/${product.variant_id}`} target="_blank">
								<div
									style={{
										backgroundColor: "#F7F7FA",
										width: 80,
										height: 80,
										borderRadius: 8,
										overflow: "hidden",
										minWidth: 80,
									}}
									className="mr-6"
								>
									{!!imgAssets && <img src={imgAssets?.asset_url} style={{ width: 80, height: 80, objectFit: "contain" }} />}
								</div>
							</Link>
							<div>
								<InfoProduct
									name={product?.product?.name}
									sku={product.variant?.sku}
									url={!hasAttribute ? `/products/edit/${product?.product_id}` : `/products/stocks/detail/${product.variant_id}`}
								/>

								{!!_attributes && <p className="font-weight-normal mb-2 text-secondary-custom fs-12">{_attributes}</p>}
							</div>
						</div>
					</td>
				)}
				{rowSpan > 0 && (
					<td rowSpan={rowSpan} className="text-center">
						{product?.variant?.unit || "--"}
					</td>
				)}
				<td className="text-center">
					<div className="d-flex" style={{flexDirection: 'column', alignItems:'center', gap: 10}}>
						<span>{dayjs(product?.expired_info?.expiredDate).format("DD-MM-YYYY")}</span>
						{product?.status == 'error' && <OverlayTrigger
							placement="left"
							overlay={<Tooltip id="mycart-panel-tooltip">Kiểm kho lỗi: {product?.error_message}</Tooltip>}
							>
							<img src={toAbsoluteUrl("/media/warningsvg.svg")} alt=""></img>
						</OverlayTrigger>}
					</div>
				</td>
				<td className="text-center">{product?.stock_actual}</td>
				<td>
					<Field
						name={`stock-${product.id}-qty`}
						component={InputVerticalWithIncrease}
						label={""}
						required={false}
						customFeedbackLabel={" "}
						cols={["", "col-12"]}
						countChar
						maxChar={"255"}
						rows={4}
						disabled={true}
					/>
				</td>
				{_lechText}
				<td>
					<Field
						name={`stock-${product.id}-note`}
						component={TextArea}
						placeholder={formatMessage({ defaultMessage: "Nhập ghi chú" })}
						label={""}
						required={false}
						customFeedbackLabel={" "}
						cols={["", "col-12"]}
						countChar
						maxChar={"255"}
						rows={4}
						disabled={true}
					/>
				</td>
			</tr>
		</Fragment>
	);
};

export default memo(InventoryChecklistRowExpired);
