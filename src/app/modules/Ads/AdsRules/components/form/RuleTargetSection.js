import { Field, getIn, useFormikContext } from "formik";
import React, { useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import {
  Card,
  CardBody,
  InputVertical,
} from "../../../../../../_metronic/_partials/controls";
import { ReSelectVertical } from "../../../../../../_metronic/_partials/controls/forms/ReSelectVertical";
import { BullseyeIcon } from "../../../icons";
import { useAdvertiserOptions, useChannelOptions } from "../../hooks";
import style from "../../styles/MutationAdsRuleForm.module.css";
import { ADS_RULE_SCRIPT, useAdsRuleScript } from "../AdsRuleScript";
import { ModalSelectCampaign } from "../modal/ModalSelectCampaign";
import { useHistory } from "react-router-dom";

const DEFAULT_ADVERTISER_STATUS = 1;
const DEFAULT_CHANNEL_CODE = "tiktok";

const RuleTargetSection = ({ isDisabled = false }) => {
  const { formatMessage } = useIntl();
  const { setFieldValue, values } = useFormikContext();
  const scripts = useAdsRuleScript();
  const history = useHistory();

  const historyCampaignData = history?.location?.state?.campaignData;
  const formikCampaignObject = values?._campaignObject;

  const campaignData = useMemo(() => {
    return formikCampaignObject || historyCampaignData || null;
  }, [formikCampaignObject, historyCampaignData]);

  const { channelOptions, loading: loadingChannel } = useChannelOptions();
  const {
    advertiserOptions,
    loading: loadingAdvertiser,
  } = useAdvertiserOptions({
    connector_channel_code: DEFAULT_CHANNEL_CODE,
    status: DEFAULT_ADVERTISER_STATUS,
  });

  const [script_channel, script_advertiser, script_campaign] = [
    scripts[ADS_RULE_SCRIPT.channel],
    scripts[ADS_RULE_SCRIPT.advertiser],
    scripts[ADS_RULE_SCRIPT.campaign],
  ];
  const [showModalSelectCampaign, setShowModalSelectCampaign] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(
    campaignData || null
  );

  const campaignId = campaignData?.id;

  useEffect(() => {
    if (campaignId) {
      setFieldValue(script_campaign.name, campaignId);
    }

    if(campaignData?.adsAdvertiser?.id) {
      setFieldValue(script_advertiser.name, campaignData?.adsAdvertiser?.id);
    }
  }, [campaignId, script_campaign.name, script_advertiser.name, setFieldValue, campaignData]);

  useEffect(() => {
    if (formikCampaignObject && formikCampaignObject.id) {
      setSelectedCampaign(formikCampaignObject);
    }
  }, [formikCampaignObject]);

  return (
    <Card>
      <CardBody>
        <div className={style.sectionHeader}>
          <div className={style.sectionTitle}>
            <BullseyeIcon className="text-primary mr-2" />
            <p className={style.sectionTitleText}>
              {formatMessage({ defaultMessage: "Mục tiêu áp dụng" })}
            </p>
          </div>
        </div>

        <div className="row">
          <div className="col-4">
            <div className="form-group mb-0">
              <label className="col-form-label">
                {script_channel.label} <span className="text-danger">*</span>
              </label>
              <Field
                name={script_channel.name}
                render={({ field, form }) => {
                  const error = getIn(form.errors, field.name);
                  const isTouched = getIn(form.touched, field.name);
                  const shouldShowError =
                    !!error && (isTouched || form.submitCount > 0);

                  const selectedOption =
                    (channelOptions || []).find(
                      (opt) => opt.value === field.value
                    ) || null;

                  const fieldWithOption = {
                    ...field,
                    value: selectedOption,
                  };

                  return (
                    <div>
                      <ReSelectVertical
                        field={fieldWithOption}
                        form={{
                          ...form,
                          errors: { [field.name]: error },
                          touched: { [field.name]: shouldShowError },
                        }}
                        options={channelOptions || []}
                        isLoading={loadingChannel}
                        isForUT02={true}
                        hideBottom
                        isDisabled={isDisabled}
                        placeholder={script_channel.placeholder}
                        formatOptionLabel={(option) => {
                          return (
                            <div>
                              {!!option.logo && (
                                <img
                                  src={option.logo}
                                  alt=""
                                  style={{
                                    width: 15,
                                    height: 15,
                                    marginRight: 4,
                                  }}
                                />
                              )}
                              {option.label}
                            </div>
                          );
                        }}
                        onChanged={(option) => {
                          form.setFieldValue(
                            field.name,
                            option ? option.value : undefined
                          );
                          form.setFieldTouched(field.name, true);
                          setFieldValue(script_advertiser.name, "");
                          setFieldValue(script_campaign.name, "");
                          setSelectedCampaign(null);
                        }}
                      />
                    </div>
                  );
                }}
              />
            </div>
          </div>

          <div className="col-4">
            <div className="form-group mb-0">
              <label className="col-form-label">
                {script_advertiser.label} <span className="text-danger">*</span>
              </label>
              <Field
                name={script_advertiser.name}
                render={({ field, form }) => {
                  const error = getIn(form.errors, field.name);
                  const isTouched = getIn(form.touched, field.name);
                  const shouldShowError =
                    !!error && (isTouched || form.submitCount > 0);

                  const selectedOption =
                    (advertiserOptions || []).find(
                      (opt) => opt.value === field.value
                    ) || null;

                  const fieldWithOption = {
                    ...field,
                    value: selectedOption,
                  };

                  return (
                    <div>
                      <ReSelectVertical
                        field={fieldWithOption}
                        form={{
                          ...form,
                          errors: { [field.name]: error },
                          touched: { [field.name]: shouldShowError },
                        }}
                        isDisabled={isDisabled}
                        options={advertiserOptions || []}
                        isForUT02={true}
                        placeholder={script_advertiser.placeholder}
                        isLoading={loadingAdvertiser}
                        hideBottom
                        formatOptionLabel={(option) => {
                          return (
                            <div>
                              {!!option.logo && (
                                <img
                                  src={option.logo}
                                  alt=""
                                  style={{
                                    width: 15,
                                    height: 15,
                                    marginRight: 4,
                                  }}
                                />
                              )}
                              {option.label}
                            </div>
                          );
                        }}
                        onChanged={(option) => {
                          form.setFieldValue(
                            field.name,
                            option ? option.value : undefined
                          );
                          form.setFieldTouched(field.name, true);
                          setFieldValue(script_campaign.name, "");
                          setSelectedCampaign(null);
                        }}
                      />
                    </div>
                  );
                }}
              />
            </div>
          </div>

          <div className="col-4 d-flex align-items-start">
            <div style={{ width: "195px" }}>
              <Field
                name={script_campaign.name}
                render={({ field, form }) => {
                  const error = getIn(form.errors, field.name);
                  const isTouched = getIn(form.touched, field.name);
                  const shouldShowError =
                    !!error && (isTouched || form.submitCount > 0);

                  // Get campaign name from local state (form only stores campaign id)
                  const campaignName =
                    selectedCampaign && selectedCampaign.name
                      ? selectedCampaign.name
                      : "";

                  return (
                    <div>
                      <InputVertical
                        field={{
                          ...field,
                          value: campaignName,
                        }}
                        form={{
                          ...form,
                          errors: { [field.name]: error },
                          touched: { [field.name]: shouldShowError },
                        }}
                        label={script_campaign.label}
                        placeholder={script_campaign.placeholder}
                        required={script_campaign.required}
                        disabled={true}
                        readOnly={true}
                      />
                    </div>
                  );
                }}
              />
            </div>

            <div className="ml-2" style={{ marginTop: "2.925rem" }}>
              <button
                disabled={isDisabled}
                onClick={() => {
                  setShowModalSelectCampaign(true);
                }}
                type="button"
                className="btn btn-primary"
              >
                {formatMessage({ defaultMessage: "Chọn chiến dịch" })}
              </button>
            </div>
          </div>
        </div>

        {showModalSelectCampaign && (
          <ModalSelectCampaign
            show={showModalSelectCampaign}
            onHide={() => {
              setShowModalSelectCampaign(false);
            }}
            onConfirm={(campaign) => {
              setFieldValue(script_campaign.name, campaign ? campaign.id : "");
              setSelectedCampaign(campaign || null);
              setShowModalSelectCampaign(false);
            }}
            selectedCampaignProp={selectedCampaign}
          />
        )}
      </CardBody>
    </Card>
  );
};

export { RuleTargetSection };
