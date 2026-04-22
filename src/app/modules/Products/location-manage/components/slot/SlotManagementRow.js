import React, { memo, useMemo, useState } from "react";
import { Dropdown, OverlayTrigger, Tooltip } from "react-bootstrap";
import dayjs from "dayjs";
import _ from "lodash";
import { useHistory } from "react-router-dom";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import ModalDetailStock from "../../dialogs/slot/ModalDetailStock";

const SlotManagementRow = ({ key, location, setShowDetail, locationManagerUpdate }) => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const { addToast } = useToasts();
    const [showDetailStock, setShowDetailStock] = useState(null)
    
    const renderAction = useMemo(() => {
        return (
            <Dropdown drop="down">
                <Dropdown.Toggle className="btn-outline-secondary">{formatMessage({ defaultMessage: "Chọn" })}</Dropdown.Toggle>

                <Dropdown.Menu>
                    <Dropdown.Item
                        className="mb-1 d-flex"
                        onClick={async (e) => {
                            e.preventDefault();
                            setShowDetail({
                                type: 'slot',
                                dataDetail: location
                            })
                        }}
                    >
                        {formatMessage({ defaultMessage: "Chỉnh sửa" })}
                    </Dropdown.Item>
                    <Dropdown.Item
                        className="mb-1 d-flex"
                        onClick={async (e) => {
                            e.preventDefault();
                            let { data } = await locationManagerUpdate({
                                variables: {
                                    updated: {
                                        id: location?.id,
                                        isActive: false
                                    },
                                },
                            });
                            if (data?.locationManagerUpdate?.success) {
                                addToast(formatMessage({ defaultMessage: "Dừng hoạt động khu vực thành công." }), { appearance: "success" });
                            } else {
                                addToast(data?.locationManagerUpdate?.message || formatMessage({ defaultMessage: "Dừng hoạt động khu vực thất bại." }), { appearance: "error" });
                            }
                        }}
                    >
                        {formatMessage({ defaultMessage: "Dừng hoạt động" })}
                    </Dropdown.Item>
                    <Dropdown.Item
                        className="mb-1 d-flex"
                        onClick={async (e) => {
                            e.preventDefault();
                            let { data } = await locationManagerUpdate({
                                variables: {
                                    updated: {
                                        id: location?.id,
                                        isActive: true
                                    },
                                },
                            });
                            if (data?.locationManagerUpdate?.success) {
                                addToast(formatMessage({ defaultMessage: "Bật hoạt động khu vực thành công." }), { appearance: "success" });
                            } else {
                                addToast(data?.locationManagerUpdate?.message || formatMessage({ defaultMessage: "Bật hoạt động khu vực thất bại." }), { appearance: "error" });
                            }
                        }}
                    >
                        {formatMessage({ defaultMessage: "Bật hoạt động" })}
                    </Dropdown.Item>
                </Dropdown.Menu>
            </Dropdown>
        );
    }, [location]);
    console.log(showDetailStock)
    return (
        <>
            {showDetailStock?.show && <ModalDetailStock 
                show={showDetailStock?.show}
                onHide={() => setShowDetailStock(null)}
                location={showDetailStock?.location}
            />}
            <tr key={key} style={{ borderBottom: "1px solid #D9D9D9" }}>
                <td style={{ verticalAlign: "center" }}>
                    <div>{location?.code}</div>
                </td>
                <td style={{ verticalAlign: "center" }}>
                    <div>{location?.name}</div>
                </td>
                <td style={{ verticalAlign: "center" }}>
                    <div style={{ color: !!location?.isActive ? "#52c41a" : "#ff4d4f" }}>{
                        formatMessage({defaultMessage: '{status}'}, {status: !!location?.isActive ? 'Hoạt động' : 'Dừng hoạt động'})
                    }</div>
                </td>
                <td style={{ verticalAlign: "center" }}>
                    {
                        formatMessage({defaultMessage: '{status}'}, {status: location?.storageEquipment?.usageCapacityRatio < 100 ? 'Còn trống' : 'Đã đầy'})
                    }
                </td>
                <td style={{ verticalAlign: "center" }}>
                    <span 
                        style={{ color: location?.storageEquipment?.usageCapacityRatio < 100 ? "#52c41a" : "#ff4d4f", cursor: 'pointer' }} 
                        onClick={() => {
                            setShowDetailStock({
                                show: true,
                                location: location
                            })
                        }}
                    >
                        {`${location?.storageEquipment?.usageCapacityRatio}%`}
                    </span>
                </td>
                <td style={{ verticalAlign: "center" }}>
                    <div>{location?.area?.code}</div>
                </td>
                <td style={{ verticalAlign: "center" }}>
                    <div>{location?.rack?.code}</div>
                </td>
                <td style={{ verticalAlign: "center" }}>
                    <div>{location?.level?.code}</div>
                </td>
                <td style={{ verticalAlign: "center" }}>
                    <div>{location?.priority}</div>
                </td>
                <td style={{ verticalAlign: "center" }}>
                    <OverlayTrigger
                        overlay={
                            <Tooltip>
                                <div style={{ textAlign: "left" }}>
                                    <span>{formatMessage({ defaultMessage: "Thời gian tạo: {date}" }, { date: dayjs(location?.createdAt).format("DD/MM/YYYY HH:mm") })}</span>
                                </div>
                                <div style={{ textAlign: "left" }}>
                                    <span>{formatMessage({ defaultMessage: "Thời gian cập nhật: {date}" }, { date: dayjs(location?.updatedAt).format("DD/MM/YYYY HH:mm") })}</span>
                                </div>
                            </Tooltip>
                        }
                    >
                        <span className="text-primary cursor-pointer">{formatMessage({ defaultMessage: "Xem chi tiết" })}</span>
                    </OverlayTrigger>
                </td>
                <td style={{ verticalAlign: "center", textAlign: 'center' }}>{renderAction}</td>
            </tr>
        </>
    );
};

export default memo(SlotManagementRow);
