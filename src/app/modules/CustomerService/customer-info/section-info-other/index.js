import React, { useMemo } from "react";
import { useIntl } from "react-intl";
import { Field, useFormikContext } from "formik";
import { CUSTOMER_INFO_SCRIPT } from "../customer-info-script";
import {
    Card,
    CardBody,
    InputVertical,
} from "../../../../../_metronic/_partials/controls";
import { ReSelectVertical } from "../../../../../_metronic/_partials/controls/forms/ReSelectVertical";
import CreatableSelect from "react-select/creatable";
import { useToasts } from "react-toast-notifications";
import { useCustomerInfoContext } from "../CustomerInfoContext";
import { useCustomerInfoScript } from "../CustomerInfoScript";

const DEFAULT_HEIGHT = 95;

const SectionOtherInfo = ({ isEdit = false }) => {
    const { formatMessage } = useIntl();
    const { scripts } = useCustomerInfoScript();
    const { values, setFieldValue } = useFormikContext();
    const { addToast, removeAllToasts } = useToasts();

    const {
        onGetSubUser,
        loadingSubUser,
        optionSubUsers,
        stores,
        channels,
        loadingStoreAndChannel,
        loadingTags,
        tagsOption,
    } = useCustomerInfoContext();

    const [
        script_is_blacklist,
        script_status,
        script_assigned_staff,
        script_note,
        script_tag,
        script_connector_channel_code,
        script_list_store_id,
        script_ref_customer_id,
        script_seller_username,
    ] = useMemo(() => {
        return [
            scripts[CUSTOMER_INFO_SCRIPT.is_blacklist],
            scripts[CUSTOMER_INFO_SCRIPT.status],
            scripts[CUSTOMER_INFO_SCRIPT.assigned_staff],
            scripts[CUSTOMER_INFO_SCRIPT.note],
            scripts[CUSTOMER_INFO_SCRIPT.tags],
            scripts[CUSTOMER_INFO_SCRIPT.connector_channel_code],
            scripts[CUSTOMER_INFO_SCRIPT.list_store_id],
            scripts[CUSTOMER_INFO_SCRIPT.ref_customer_id],
            scripts[CUSTOMER_INFO_SCRIPT.seller_username],
        ];
    }, [scripts]);

    const selectedChannelCode =
        values?.[script_connector_channel_code.name]?.value ??
        values?.[script_connector_channel_code.name];

    return (
        <Card>
            <CardBody>
                <h5>{formatMessage({ defaultMessage: "Thông tin khác" })}</h5>

                <div className="mt-4 d-flex justify-content-between align-items-center">
                    <span>{formatMessage({ defaultMessage: "Trạng thái khách hàng" })}</span>
                    <label className="switch d-flex justify-content-center" style={{ transform: "scale(0.9)" }}>
                        <input
                            type="checkbox"
                            // disabled={isActionView}
                            checked={values[script_status.name] || false}
                            onChange={() =>
                                setFieldValue(script_status.name, !values[script_status.name])
                            }
                        />
                        <span></span>
                    </label>
                </div>

                <div className="mt-4 d-flex justify-content-between align-items-center">
                    <span>{formatMessage({ defaultMessage: "Danh sách đen" })}</span>
                    <label className="switch d-flex justify-content-center" style={{ transform: "scale(0.9)" }}>
                        <input
                            type="checkbox"
                            // disabled={isActionView}
                            checked={values[script_is_blacklist.name] || false}
                            onChange={() =>
                                setFieldValue(script_is_blacklist.name, !values[script_is_blacklist.name])
                            }
                        />
                        <span></span>
                    </label>
                </div>

                <div className="mt-4" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                    <Field
                        name={script_assigned_staff.name}
                        label={script_assigned_staff.label}
                        placeholder={script_assigned_staff.placeholder}
                        component={ReSelectVertical}
                        isLoading={loadingSubUser}
                        options={optionSubUsers}
                        onFocus={() => !optionSubUsers.length && onGetSubUser()}
                        controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                    />
                </div>

                <div className="mt-4" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                    <Field
                        name={script_note.name}
                        component={InputVertical}
                        label={script_note.label}
                        placeholder={script_note.placeholder}
                        style={{ background: "#fff" }}
                    />
                </div>

                <div className="mt-4" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                    <div className="mb-3">{script_tag.label}</div>
                    <CreatableSelect
                        placeholder={script_tag.placeholder}
                        isMulti
                        isClearable
                        value={values[script_tag.name] || []}
                        isLoading={loadingTags}
                        options={tagsOption}
                        onChange={(value) => {
                            if (!value) {
                                setFieldValue(script_tag.name, []);
                                return;
                            }

                            if (value.some((v) => v?.label?.trim()?.length > 255)) {
                                removeAllToasts();
                                addToast(
                                    formatMessage({ defaultMessage: "Tag sản phẩm tối đa chỉ được 255 ký tự" }),
                                    { appearance: "error" }
                                );
                                return;
                            }

                            const mapped = value.map((v) => ({
                                value: v?.__isNew__ ? null : v?.value,
                                label: v?.label,
                            }));

                            setFieldValue(script_tag.name, mapped);
                        }}
                        formatCreateLabel={(inputValue) =>
                            formatMessage({ defaultMessage: "Tạo mới: {value}" }, { value: inputValue })
                        }
                    />
                </div>

                {!isEdit && (
                    <>
                        <div className="mt-4" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={script_connector_channel_code.name}
                                label={script_connector_channel_code.label}
                                placeholder={script_connector_channel_code.placeholder}
                                component={ReSelectVertical}
                                isLoading={loadingStoreAndChannel}
                                options={channels}
                                onChanged={() => setFieldValue(script_list_store_id.name, undefined)}
                                controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                                formatOptionLabel={(option) => (
                                    <div className="d-flex align-items-center">
                                        {!!option.logo && (
                                            <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 8 }} />
                                        )}
                                        <span>{option.label}</span>
                                    </div>
                                )}
                            />
                        </div>

                        <div className="mt-4" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={script_list_store_id.name}
                                label={script_list_store_id.label}
                                placeholder={script_list_store_id.placeholder}
                                component={ReSelectVertical}
                                isDisabled={!values[script_connector_channel_code.name]}
                                isLoading={loadingStoreAndChannel}
                                options={stores.filter((s) => s.connector_channel_code === selectedChannelCode)}
                                controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
                                formatOptionLabel={(option) => (
                                    <div className="d-flex align-items-center">
                                        {!!option.logo && (
                                            <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 8 }} />
                                        )}
                                        <span>{option.label}</span>
                                    </div>
                                )}
                            />
                        </div>

                        <div className="mt-4" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={script_ref_customer_id.name}
                                component={InputVertical}
                                label={script_ref_customer_id.label}
                                placeholder={script_ref_customer_id.placeholder}
                                style={{ background: "#fff" }}
                            />
                        </div>

                        <div className="mt-4" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={script_seller_username.name}
                                component={InputVertical}
                                label={script_seller_username.label}
                                placeholder={script_seller_username.placeholder}
                                style={{ background: "#fff" }}
                            />
                        </div>
                    </>
                )}
            </CardBody>
        </Card>
    );
};

export default SectionOtherInfo;
