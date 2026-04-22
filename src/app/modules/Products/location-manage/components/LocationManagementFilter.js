import dayjs from "dayjs";
import _ from "lodash";
import queryString from "querystring";
import React, { Fragment, memo, useMemo, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import Select from "react-select";
import clsx from "clsx";
import { useIntl } from "react-intl";
import { SUB_TABS, TABS } from "../constants";
import AreaManagementFilter from "./area/AreaManagementFilter";
import RackManagementFilter from "./rack/RackManagementFilter";
import FloorManagementFilter from "./floor/FloorManagementFilter";
import SlotManagementFilter from "./slot/SlotmanagementFilter";
import AisleManagementFilter from "./aisle/AisleManagementFilter";

const LocationManagementFilter = ({dataWarehouse, setShowAdd, setShowAddFile}) => {
    const location = useLocation()
    const history = useHistory();
    const {formatMessage} = useIntl()
    const params = queryString.parse(location.search.slice(1, 100000));
    const optionsWarehouse = useMemo(() => {
        if (!dataWarehouse) return []
        return dataWarehouse?.smeWarehouse?.data?.map(wh => ({
            label: wh?.name,
            value: wh?.id
        }))
    }, [dataWarehouse])

    return <>
         <div className="d-flex w-100 mb-4" style={{ zIndex: 1 }}>
            <div style={{ flex: 1 }}>
                <ul className="nav nav-tabs">
                    {TABS.map((tab, index) => {
                        const isActive = !!params?.tab ? params?.tab == tab?.value : tab?.value == 'location'
                        return (
                            <li key={index}>
                                <a
                                    style={{ fontSize: "16px" }}
                                    className={`nav-link ${isActive ? "active" : ""}`}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        history.push(
                                            `/products/location-manage?tab=${tab.value}`
                                        );
                                    }}
                                >
                                    {tab.label}
                                </a>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
        <div className="row">
            <div className="col-3">
                <Select
                    placeholder={formatMessage({ defaultMessage: "Kho" })}
                    isClearable={false}
                    className="w-100 custom-select-warehouse-sme"
                    value={params?.warehouse ? optionsWarehouse?.find(item => item?.value == params?.warehouse) : optionsWarehouse?.[0]}
                    options={optionsWarehouse}
                    onChange={(value) => {
                        history.push(
                            `/products/location-manage?${queryString.stringify(_.omit({
                                ...params,
                                page: 1,
                                warehouse: value.value,
                            }, ['area', 'priority', 'isActive', 'q', 'rack', 'floor', 'usage_capacity']))}`
                        );
                    }}
                />
            </div>
        </div>
        <ul className="nav nav-tabs-custom nav-tabs-line mb-5 fs-6">
            {SUB_TABS.map(tab => {
                const isActive = !!params?.sub_tab ? params?.sub_tab == tab?.value : tab?.value == 'slot'
                return <li
                    className="nav-item"
                    key={`report-tab-${tab?.value}`}
                    onClick={(e) => {
                        e.preventDefault();
                        history.push(
                            `/products/location-manage?${queryString.stringify(_.omit({
                                ...params,
                                page: 1,
                                sub_tab: tab.value,
                            }, ['area', 'priority', 'isActive', 'q', 'rack', 'floor', 'usage_capacity']))}`
                        );
                    }}
                >
                    <a
                        className={clsx('nav-link', { active: isActive})}
                        data-bs-toggle="tab"
                        href=""
                    >
                        {tab?.label}
                    </a>
                </li>

            })}
        </ul>
        {params?.sub_tab == 'area' && <AreaManagementFilter setShowAdd={setShowAdd}/>}
        {params?.sub_tab == 'rack' && <RackManagementFilter setShowAdd={setShowAdd} optionsWarehouse={optionsWarehouse} setShowAddFile={setShowAddFile}/>}
        {params?.sub_tab == 'aisle' && <AisleManagementFilter setShowAdd={setShowAdd} optionsWarehouse={optionsWarehouse} setShowAddFile={setShowAddFile}/>}
        {params?.sub_tab == 'level' && <FloorManagementFilter setShowAdd={setShowAdd} optionsWarehouse={optionsWarehouse}/>}
        {(params?.sub_tab == 'slot' || !params?.sub_tab) && <SlotManagementFilter setShowAdd={setShowAdd} optionsWarehouse={optionsWarehouse} setShowAddFile={setShowAddFile}/>}
    </>
}

export default LocationManagementFilter