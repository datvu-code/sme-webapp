import { useLazyQuery } from "@apollo/client";
import dayjs from "dayjs";
import { useFormikContext } from "formik";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useIntl } from "react-intl";
import DatePicker from "rsuite/DatePicker";
import query_mktGetTimeSlotsFlashSale from "../../../../graphql/query_mktGetTimeSlotsFlashSale";

const FORMAT_DATE = "YYYY-MM-DD"
const MAX_MULTIPLE = 20

const ShopeeDatePicker = ({ isActionView, channelCode, isMultiple, name = "timeValue", id }) => {
    const [openDatePicker, setOpenDatePicker] = useState(false)
    const { formatMessage } = useIntl();
    const { values, setFieldValue, errors } = useFormikContext();
    const [daySelected, setDaySelected] = useState(dayjs().format(FORMAT_DATE))
    const storeId = values["store"]
    const [flashsaleTime, setFlashsaleTime] = useState({})
    const [fsIdSelected, setFSIdSelected] = useState([]) // { end_time, start_time, timeslot_id}[]
    const ref1 = useRef(null);
    const ref2 = useRef(null);
    const isError = errors[name];
    useEffect(() => {
        const clickEvent = (e) => {
            if (e.target) {
                if (!ref1.current?.contains(e.target)
                    && !ref2.current?.contains(e.target)) {
                    setOpenDatePicker(false)
                }
            }
        };
        window.addEventListener("mousedown", clickEvent);
        return () => {
            window.removeEventListener("mousedown", clickEvent);
        };
    }, []);

    const groupData = (listData = dem) => {
        const __flashsaleTime = {}
        listData.forEach(d => {
            const __key = dayjs.unix(d.start_time).format(FORMAT_DATE)
            if (!__flashsaleTime[__key]) __flashsaleTime[__key] = [];
            __flashsaleTime[__key].push(d)
        })
        setFlashsaleTime(__flashsaleTime);
        const selected = values[name] ?? [];
        const __ = selected.filter(_ => listData.some(d => d.timeslot_id == _?.timeslot_id)) // vì mỗi lần mở calendar lên là gọi lại api nên data sẽ bị sai khác => cần filter lại chỗ này => tình huống chọn 1 ca fs nhưng bị lọc bỏ đi thì sao ?
        setFSIdSelected(__)
    }

    const [mktGetTimeSlotsFlashSale, { loading }] = useLazyQuery(query_mktGetTimeSlotsFlashSale, {
        onCompleted: (data) => {
            groupData(data?.mktGetTimeSlotsFlashSale ?? [])
        }
    })

    const timeSelected = useMemo(() => {
        const res = []; // {date, times}[]
        let __ = (values[name] ?? []).sort((a, b) => a.start_time - b.start_time); // sort theo giảm dần
        if (__.length > 1 && !isMultiple) __ = [] // đang xử lý trường hợp tạo ctrình lẻ
        __.forEach(_ => {
            const date = dayjs.unix(_?.start_time).format("DD/MM/YYYY")
            const fnd = res.findIndex(r => r?.date == date);
            if (fnd > -1) {
                res[fnd].times.push({
                    start: dayjs.unix(_?.start_time).format("HH:mm"),
                    end: dayjs.unix(_?.end_time).format("HH:mm"),
                    id: _?.timeslot_id
                })
            }
            else {
                res.push({
                    date, times: [{
                        start: dayjs.unix(_?.start_time).format("HH:mm"),
                        end: dayjs.unix(_?.end_time).format("HH:mm"),
                        id: _?.timeslot_id
                    }]
                })
            }
        })
        return res
    }, [values[name]])

    return <div style={{ position: 'relative' }} ref={ref1}>
        <span
            onClick={() => {
                if (!!storeId && !isActionView) {
                    setOpenDatePicker(!openDatePicker);
                    setDaySelected(dayjs().format(FORMAT_DATE))
                    if (!openDatePicker) {
                        // groupData()
                        // có thể tối ưu là gọi 1 lần thôi
                        mktGetTimeSlotsFlashSale({
                            variables: {
                                store_id: +storeId,
                                start_time: dayjs().unix() + 60,
                                end_time: dayjs().unix() + 2 * 30 * 24 * 60 * 60,
                                connector_channel_code: channelCode
                            }
                        })
                    }
                }
            }}
            id={id}
            style={{ border: isError ? "1px solid #ff4615" : "1px solid #e5e5ea", borderRadius: "8px", padding: "8px", display: "block" }}
        >
            {!timeSelected?.length ? <span style={{ lineHeight: "27px" }}>{formatMessage({ defaultMessage: "Chọn khung giờ" })}</span> : ``}
            {timeSelected?.map((t, idx) => {
                return <div key={idx} className="d-flex align-items-center">
                    <span style={{ lineHeight: "27px", flex: "none" }}>{t?.date}</span>
                    <div className="d-flex flex-wrap mb-1">
                        {t?.times?.map((time, i) => {
                            return <span
                                key={i}
                                className="bg-primary d-flex align-items-center ml-3 mb-1"
                                style={{ padding: "4px 6px", borderRadius: "6px", width: "fit-content", color: "#fff" }}
                            >
                                <span>{`${time?.start} ~ ${time?.end}`}</span>
                                <X onClick={(e) => {
                                    e.stopPropagation();
                                    e.preventDefault()
                                    if (!openDatePicker && !isActionView) {
                                        const data = values[name] ?? [];
                                        setFieldValue(name, data?.filter(d => d?.timeslot_id != time?.id))
                                    }
                                }} />
                            </span>
                        })}
                    </div>
                </div>
            })}
        </span>
        <div id="shopee-date-picker-container"
            ref={ref2}
            className={`custom-date-picker-flashsale-shopee ${openDatePicker ? "open" : ""}`}
        >
            <div className="d-flex justify-content-between"><h6 className="d-flex align-items-center">{formatMessage({ defaultMessage: "Chọn khung giờ Flash sale của shop" })} {loading && <CircleProgress />} </h6>
                <div className="cursor-pointer p-2" onClick={() => {
                    setOpenDatePicker(false)
                }}>
                    <X />
                </div>
            </div>
            <span className="text-primary">{isMultiple ? `${formatMessage({ defaultMessage: "Đã chọn:" })} ${fsIdSelected.length}/${MAX_MULTIPLE} khung giờ` : ""}</span>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
                <div id="shopee-flash-sale-picker">
                    {/* <b>{formatMessage({ defaultMessage: "Ngày" })}</b> */}
                    <DatePicker
                        disabled={isActionView}
                        menuClassName="flash-sale-calender mt-2"
                        menuStyle={{ boxShadow: "none" }}
                        className="custome__style__input__date"
                        style={{ display: "none" }}
                        format={'dd/MM/yyyy'}
                        defaultValue={new Date()}
                        container={() => {
                            const c = document.getElementById("shopee-flash-sale-picker")
                            return c
                        }}
                        value={dayjs(daySelected).toDate()}
                        open={openDatePicker}
                        onSelect={(d) => {
                            setDaySelected(dayjs(d).format(FORMAT_DATE))
                        }}
                        renderCell={date => {
                            const day = date.getDate();
                            const __key = dayjs(date).format(FORMAT_DATE)
                            const flashsaleData = flashsaleTime[__key] ?? [];
                            const fsSelected = flashsaleData.filter(fs => !!fsIdSelected.some(_ => _?.timeslot_id == fs?.timeslot_id))?.length ?? 0
                            const isToday = dayjs().format(FORMAT_DATE) == __key
                            return <div className={`custom-cell ${!!flashsaleData?.length && "has-data"}`}>
                                <div style={{ fontSize: 12 }}>
                                    {day}
                                </div>
                                <div className={isToday ? "custom-today" : ""} style={{ width: "4px", height: "4px", margin: "0 auto", borderRadius: "4px" }}></div>
                                {!!flashsaleData?.length && <div style={{ fontSize: 10, whiteSpace: "normal", overflow: "hidden", lineHeight: "12px" }}>
                                    {`${flashsaleData?.length} ${formatMessage({ defaultMessage: "khung" })}`}
                                </div>}
                                {!!fsSelected &&
                                    <div style={{
                                        width: "24px",
                                        height: "24px",
                                        lineHeight: "24px",
                                        borderRadius: "24px",
                                        border: "1px solid #fff",
                                        color: "#fff",
                                        position: "absolute",
                                        top: "-12px",
                                        right: "-12px",
                                        zIndex: 2,
                                        fontWeight: "bold"
                                    }}
                                        className="bg-primary">
                                        {fsSelected}
                                    </div>}
                            </div>;
                        }}
                        locale={{
                            sunday: "CN",
                            monday: "T2",
                            tuesday: "T3",
                            wednesday: "T4",
                            thursday: "T5",
                            friday: "T6",
                            saturday: "T7",
                            hours: formatMessage({ defaultMessage: "Giờ" }),
                            minutes: formatMessage({ defaultMessage: "Phút" }),
                            seconds: formatMessage({ defaultMessage: "Giây" }),
                            formattedMonthPattern: "MM/yyyy",
                            formattedDayPattern: "dd/MM/yyyy",
                        }}
                    />
                </div>
                <div className="d-flex flex-column">
                    {/* <b>{formatMessage({ defaultMessage: "Khung giờ" })}</b> */}
                    <div style={{ border: "1px solid #e5e5ea", flex: 1 }} className="mt-2">
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
                            <div style={{ lineHeight: "48px", borderBottom: "1px solid #e5e5ea", borderRight: "1px solid #e5e5ea", background: "#e5e5ea70", paddingLeft: "8px" }}>{formatMessage({ defaultMessage: "Khung giờ" })}</div>
                            <div style={{ lineHeight: "48px", borderBottom: "1px solid #e5e5ea", background: "#e5e5ea70", paddingLeft: "8px" }}>{formatMessage({ defaultMessage: "Sản phẩm" })}</div>
                        </div>
                        <div style={{ height: "359px", overflow: "scroll" }}>
                            {(flashsaleTime[daySelected] ?? []).map((d, idx) => {
                                const timeStart = dayjs.unix(d.start_time).format("HH:mm:ss")
                                const timeEnd = dayjs.unix(d.end_time).format("HH:mm:ss")
                                const isSelected = fsIdSelected.some(_ => _?.timeslot_id == d?.timeslot_id)
                                return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }} key={idx}>
                                    <div className="px-2 py-3 d-flex align-items-center">
                                        <label className={`${isMultiple ? "checkbox" : "radio"} mr-4`} style={{ fontSize: "13px", fontWeight: 500 }}>
                                            <input
                                                type={isMultiple ? "checkbox" : "radio"}
                                                checked={isSelected}
                                                onChange={(e) => {
                                                    if (isMultiple) {
                                                        const check = fsIdSelected.findIndex(_ => _?.timeslot_id == d?.timeslot_id)
                                                        if (check > -1) {
                                                            setFSIdSelected([...fsIdSelected.filter(_ => _?.timeslot_id != d?.timeslot_id)])
                                                        }
                                                        else {
                                                            setFSIdSelected(prev => [...prev, d])
                                                        }
                                                    }
                                                    else {
                                                        // const focusDate = dayjs.unix(d?.start_time).format(FORMAT_DATE);
                                                        // const check = fsIdSelected.findIndex(_ => focusDate == dayjs.unix(_?.start_time).format(FORMAT_DATE))
                                                        const check = fsIdSelected.findIndex(_ => _?.timeslot_id == d?.timeslot_id)
                                                        if (check > -1) {
                                                            // fsIdSelected[check] = d
                                                            // setFSIdSelected([...fsIdSelected])
                                                        }
                                                        else {
                                                            setFSIdSelected([d])
                                                            // setFSIdSelected(prev => [...prev, d])
                                                        }
                                                    }
                                                }}
                                            />
                                            <span></span>
                                            &ensp; {`${timeStart} - ${timeEnd}`}
                                        </label>
                                    </div>
                                    <div className="px-2 py-3" style={{ fontSize: "13px", fontWeight: 500 }}>{formatMessage({ defaultMessage: "Số sản phẩm tham gia 10" })}</div>
                                </div>
                            })}
                        </div>
                    </div>
                </div>
            </div>
            <div className='d-flex justify-content-end p-2'>
                <button onClick={() => { setFSIdSelected([]); setOpenDatePicker(false) }} className="btn btn-secondary mr-4" style={{ width: 120 }}>
                    {formatMessage({ defaultMessage: "Huỷ" })}
                </button>
                <button
                    disabled={!fsIdSelected.length || (isMultiple && fsIdSelected.length > MAX_MULTIPLE)}
                    onClick={() => {
                        setFieldValue(name, fsIdSelected)
                        setOpenDatePicker(false)
                    }} className="btn btn-primary" style={{ width: 150 }}>
                    {formatMessage({ defaultMessage: "Xác nhận" })}
                </button>
            </div>
        </div>
    </div>
}

const X = ({ onClick }) => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-x" viewBox="0 0 16 16" style={!!onClick ? { cursor: "pointer" } : {}} onClick={onClick}>
    <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
</svg>

const CircleProgress = () => {
    return (
        <div className="circle-progress">
            <div className="rotate-ifinite" />
        </div>
    );
};

export default ShopeeDatePicker