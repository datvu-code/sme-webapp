import React, { memo, useMemo, useState } from "react";
import queryString from "querystring";
import { useHistory, useLocation } from "react-router-dom";
import { useIntl } from "react-intl";
import _ from "lodash";
import { Button, RadioButtonGroup, Tab } from "../../../../ui/common";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import ModalTrackingCampaign from "../dialog/ModalTrackingCampaign";
import CampaignTemplateCount from "./CampaignTemplateCount";
import SaleCount from "./SaleCount";
import { STATUS_PACK_TAB, STATUS_TEMPLATE } from "../Constants";
import Card from "../../../../ui/common/Card";
import useTrackingGA4 from "../../../../hooks/useTrackingGA4";

const SaleListHeader = memo(({ whereCondition }) => {
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const history = useHistory();
    const { formatMessage } = useIntl();

    const [currentStatus, setCurrentStatus] = useState(STATUS_PACK_TAB[0]?.title || "");
    const [modalTrackingCampaign, setModalTrackingCampaign] = useState(false);
    const { trackClick } = useTrackingGA4("sale_list");
    useMemo(() => {
        if (!params.type) {
            setCurrentStatus(STATUS_PACK_TAB[0]?.title);
        }

        let findedStatus =
            STATUS_PACK_TAB?.find((_status) => _status?.status === params?.type) ||
            STATUS_PACK_TAB?.find((_status) =>
                _status?.sub?.some((_sub) => _sub?.status === params?.type)
            );

        setCurrentStatus(findedStatus?.title);
    }, [params?.type]);

    const statusTabsData = useMemo(() => {
        return STATUS_PACK_TAB.map((_tab) => {
            const { title, status, sub } = _tab;
            const isAllTab = !status && sub.length == 0;

            return {
                value: status || "all",
                label: isAllTab ? (
                    <>{title}</>
                ) : (
                    <>
                        {title}
                        <span className="ml-1">
                            (
                            {
                                <SaleCount
                                    whereCondition={{
                                        ...whereCondition,
                                        list_status: status == "pending" ? [1] : [2],
                                        list_sub_status: [],
                                    }}
                                />
                            }
                            )
                        </span>
                    </>
                ),
                isActive: () => {
                    return (
                        (!params.type && isAllTab) ||
                        (params.type &&
                            (status === params?.type ||
                                sub?.some((_sub) => _sub?.status === params?.type)))
                    );
                },
                onClick: () => {
                    setCurrentStatus(title);

                    const findedIndexOrderDefault = sub?.findIndex((_sub) => !!_sub?.default);

                    history.push(
                        `/marketing/sale-list?${queryString.stringify({
                            ...params,
                            page: 1,
                            type: sub?.length > 0 ? sub[findedIndexOrderDefault].status : status,
                        })}`
                    );
                },
            };
        });
    }, [history, params, whereCondition]);

    const templateTabsData = useMemo(() => {
        return STATUS_TEMPLATE.map((_tab) => {
            const { title, status } = _tab;
            const isAllTab = !status;

            return {
                value: status || "all",
                label: isAllTab ? (
                    <>{title}</>
                ) : (
                    <>
                        {title}
                        <span className="ml-1">
                            (
                            <CampaignTemplateCount
                                whereCondition={_.omit(
                                    {
                                        ...whereCondition,
                                        list_status: status == "pending" ? [1] : [2],
                                    },
                                    ["list_sub_status"]
                                )}
                            />
                            )
                        </span>
                    </>
                ),
                isActive: () => {
                    return (
                        (!params.type && isAllTab) ||
                        (params.type && status === params?.type)
                    );
                },
                onClick: () => {
                    setCurrentStatus(title);
                    history.push(
                        `/marketing/sale-list?${queryString.stringify({
                            ...params,
                            page: 1,
                            type: status,
                        })}`
                    );
                },
            };
        });
    }, [history, params, whereCondition]);

    return (
        <>
            {modalTrackingCampaign && (
                <ModalTrackingCampaign
                    onHide={() => setModalTrackingCampaign(false)}
                    show={modalTrackingCampaign}
                />
            )}

            <div>
                {(params?.typeCampaign == "single" || !params?.typeCampaign) && (
                    <Tab
                        tabs={statusTabsData}
                        rightContent={
                            <div
                                className="d-flex align-items-center"
                                style={{ textAlign: "right" }}
                            >
                                <Button
                                    variant="secondary"
                                    className="tw-mr-2"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setModalTrackingCampaign(true);
                                    }}
                                >
                                    {formatMessage({ defaultMessage: "Tải chương trình" })}
                                </Button>
                                <AuthorizationWrapper keys={["marketing_list_update"]}>
                                    <Button
                                        variant="primary"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            trackClick({
                                                action: "Tạo chương trình",
                                                channel: "shopee",
                                                campaign_type: "single",
                                            });
                                            history.push(
                                                `/marketing/campaign-create?${queryString.stringify({
                                                    channel: "shopee",
                                                })}`
                                            );
                                        }}
                                    >
                                        {formatMessage({ defaultMessage: "Tạo chương trình" })}
                                    </Button>
                                </AuthorizationWrapper>
                            </div>
                        }
                    />
                )}

                {(params?.typeCampaign == "single" || !params?.typeCampaign) && (
                    <>
                        {STATUS_PACK_TAB?.find((s) => s?.title == currentStatus)?.sub?.length >
                            0 && (
                                <div className="tw-pt-4">
                                    <RadioButtonGroup
                                        name="sale-list-sub-status"
                                        value={params?.type}
                                        onChange={(type) => {
                                            history.push(
                                                `/marketing/sale-list?${queryString.stringify({
                                                    ...params,
                                                    page: 1,
                                                    type,
                                                })}`
                                            );
                                        }}
                                        options={STATUS_PACK_TAB?.find((s) => s?.title == currentStatus)?.sub?.map(
                                            (sub_status) => ({
                                                value: sub_status?.status,
                                                label: (
                                                    <>
                                                        {sub_status?.name}{" "}
                                                        (
                                                        <SaleCount
                                                            params={params}
                                                            whereCondition={{
                                                                ...whereCondition,
                                                                list_status: [2],
                                                                list_sub_status: [sub_status?.status],
                                                            }}
                                                        />
                                                        )
                                                    </>
                                                ),
                                            })
                                        ) || []}
                                        gap="20px"
                                    />
                                </div>
                            )}
                    </>
                )}
            </div>

            {params?.typeCampaign == "template" && (
                <Tab
                    tabs={templateTabsData}
                    rightContent={
                        <div
                            className="d-flex align-items-center"
                            style={{ textAlign: "right" }}
                        >
                            <AuthorizationWrapper keys={["marketing_list_update"]}>
                                <Button
                                    variant="primary"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        trackClick({
                                            action: "Tạo chương trình",
                                            channel: "shopee",
                                            campaign_type: "template",
                                        });
                                        history.push(
                                            `/marketing/campaign-template-create?${queryString.stringify({
                                                channel: "shopee",
                                            })}`
                                        );
                                    }}
                                >
                                    {formatMessage({ defaultMessage: "Tạo chương trình" })}
                                </Button>
                            </AuthorizationWrapper>
                        </div>
                    }
                />
            )}
        </>
    );
});

export default SaleListHeader;
