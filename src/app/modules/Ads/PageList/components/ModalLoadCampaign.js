import { Button, ReSelectVertical } from "@/ui/common";
import { Field, Formik, useFormikContext } from "formik";
import React from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import { useAdvertiserOptions, useChannelOptions } from "../../AdsRules/hooks";

const LOAD_CAMPAIGN_FORM = {
  channel: "channel",
  advertiser: "advertiser",
};

const ModalLoadCampaignFormFields = ({ defaultConnectorChannelCode }) => {
  const { formatMessage } = useIntl();
  const { values, setFieldValue } = useFormikContext();

  const channelCode =
    values[LOAD_CAMPAIGN_FORM.channel] || defaultConnectorChannelCode;

  const { channelOptions, loading: loadingChannel } = useChannelOptions(
    channelCode
  );

  const {
    advertiserOptions,
    loading: loadingAdvertisers,
  } = useAdvertiserOptions({
    connector_channel_code: channelCode,
    status: 1,
  });

  return (
    <div className="tw-flex tw-flex-col tw-gap-2">
      <div
        className="tw-grid tw-items-center"
        style={{ gridTemplateColumns: "2fr 4fr" }}
      >
        <label
          className="tw-block tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-0"
          htmlFor={`${LOAD_CAMPAIGN_FORM.channel}-input`}
        >
          {formatMessage({ defaultMessage: "Sàn" })}
          <span className="tw-text-red-500 tw-ml-0.5">*</span>
        </label>
        <div className="tw-min-w-0">
          <Field
            id={`${LOAD_CAMPAIGN_FORM.channel}-input`}
            name={LOAD_CAMPAIGN_FORM.channel}
            component={ReSelectVertical}
            isForUT02={true}
            isMapValue
            isClearable={false}
            options={channelOptions}
            isLoading={loadingChannel}
            zIndexMenu={1052}
            placeholder={formatMessage({
              defaultMessage: "Chọn sàn",
            })}
            onChanged={() => {
              setFieldValue(LOAD_CAMPAIGN_FORM.advertiser, []);
            }}
            formatOptionLabel={(option) => (
              <div>
                <img
                  src={option.logo}
                  alt={option.label}
                  style={{ width: 20, height: 20, marginRight: 8 }}
                />
                {option.label}
              </div>
            )}
          />
        </div>
      </div>

      <div
        className="tw-grid tw-items-center"
        style={{ gridTemplateColumns: "2fr 4fr" }}
      >
        <label
          className="tw-block tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-0"
          htmlFor={`${LOAD_CAMPAIGN_FORM.advertiser}-input`}
        >
          {formatMessage({ defaultMessage: "Tài khoản quảng cáo" })}
          <span className="tw-text-red-500 tw-ml-0.5">*</span>
        </label>
        <div className="tw-min-w-0">
          <Field
            id={`${LOAD_CAMPAIGN_FORM.advertiser}-input`}
            name={LOAD_CAMPAIGN_FORM.advertiser}
            component={ReSelectVertical}
            isForUT02={true}
            isMapValue
            zIndexMenu={1052}
            isMulti
            options={advertiserOptions}
            isLoading={loadingAdvertisers}
            placeholder={formatMessage({
              defaultMessage: "Chọn tài khoản quảng cáo",
            })}
            formatOptionLabel={(option) => (
              <div>
                {option.logo ? (
                  <img
                    src={option.logo}
                    alt={option.label}
                    style={{ width: 20, height: 20, marginRight: 8 }}
                  />
                ) : null}
                {option.label}
              </div>
            )}
          />
        </div>
      </div>
    </div>
  );
};

const ModalLoadCampaign = ({
  show,
  onHide,
  defaultConnectorChannelCode,
  onConfirm,
  loading = false,
}) => {
  const { formatMessage } = useIntl();

  return (
    <Modal
      show={show}
      onHide={() => {
        if (!loading) onHide();
      }}
      centered
      keyboard={!loading}
      size="lg"
    >
      <Formik
        enableReinitialize
        initialValues={{
          [LOAD_CAMPAIGN_FORM.channel]: defaultConnectorChannelCode,
          [LOAD_CAMPAIGN_FORM.advertiser]: [],
        }}
        onSubmit={(values) => {
          const ids = Array.isArray(values[LOAD_CAMPAIGN_FORM.advertiser])
            ? values[LOAD_CAMPAIGN_FORM.advertiser]
            : [];
          onConfirm({
            connector_channel_code: values[LOAD_CAMPAIGN_FORM.channel],
            ads_advertiser_ids: ids.length ? ids : undefined,
          });
        }}
      >
        {({ handleSubmit, values }) => {
          const channelVal = values[LOAD_CAMPAIGN_FORM.channel];
          const hasChannel =
            channelVal != null && String(channelVal).trim() !== "";
          const advertiserVal = values[LOAD_CAMPAIGN_FORM.advertiser];
          const hasAdvertiser =
            Array.isArray(advertiserVal) && advertiserVal.length > 0;
          const canSubmit = hasChannel && hasAdvertiser;

          return (
            <>
              <Modal.Header closeButton>
                <Modal.Title>
                  {formatMessage({ defaultMessage: "Tải chiến dịch" })}
                </Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <ModalLoadCampaignFormFields
                  defaultConnectorChannelCode={defaultConnectorChannelCode}
                />
              </Modal.Body>
              <Modal.Footer>
                <Button
                  variant="secondary"
                  type="button"
                  onClick={onHide}
                  disabled={loading}
                >
                  {formatMessage({ defaultMessage: "Đóng" })}
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  onClick={handleSubmit}
                  disabled={loading || !canSubmit}
                >
                  {formatMessage({ defaultMessage: "Tải chiến dịch" })}
                </Button>
              </Modal.Footer>
            </>
          );
        }}
      </Formik>
    </Modal>
  );
};

export default ModalLoadCampaign;
