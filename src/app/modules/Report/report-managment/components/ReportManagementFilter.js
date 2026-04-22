import React, { memo, useMemo, useState } from 'react';
import {
    Card,
    CardBody,
} from "../../../../../_metronic/_partials/controls";
import { ReSelectStandalone, Button } from "../../../../../ui/common";
import _ from 'lodash';
import queryString from 'querystring';
import { useLocation, useHistory } from "react-router-dom";
import { useMutation, useQuery } from "@apollo/client";
import { useIntl, FormattedMessage } from 'react-intl';
import dayjs from 'dayjs';
import { useToasts } from 'react-toast-notifications';
import ImportFileDialog from '../dialogs/ImportFileDialog';
import { useReportManagementUIContext } from '../ReportManagementContext';
import ModalResult from '../dialogs/ModalResult';
import mutate_vrExportFactPlanReport from '../../../../../graphql/mutate_vrExportFactPlanReport';
import { saveAs } from 'file-saver';
import LoadingDialog from '../../../Finance/manager-cost-price/dialog/LoadingDialog';
import UpdateReportMultiple from '../dialogs/UpdateReportMultiple';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';

export default memo(({ isDisableButton }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const { dataStore, loadingStore, dataMonthYear, loadingDataMonthYear } = useReportManagementUIContext()
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { addToast } = useToasts()
    const [openImport, setOpenImport] = useState(false)
    const [updateReportMultiple, setUpdateReportMultiple] = useState(false)
    const [dataResult, setDataResult] = useState(null)

    const currentYear = dayjs().year();
    const currentMonth = dayjs().month();

    const [vrExportFactPlanReport, { loading: loadingVrExportFactPlanReport }] = useMutation(mutate_vrExportFactPlanReport)

    const [currentStore, optionsStore] = useMemo(() => {
        let _options = dataStore?.sc_stores?.map(_store => {
            let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
            return { label: _store.name, value: _store.id, logo: _channel?.logo_asset_url }
        }) || [];

        let _current = !!params?.store
            ? _options.find(_store => !!_store?.value && params?.store == _store.value)
            : _options[0];

        return [_current, _options]
    }, [dataStore, params]);

    const yearOptions = useMemo(() => {
        if (!loadingDataMonthYear && dataMonthYear?.dimReportDateOption?.success) {
            const uniqueYears = Array.from(new Set(dataMonthYear?.dimReportDateOption?.options?.map(option => option.year)));
            return uniqueYears.map(year => ({
                label: year,
                value: year
            }));
        }
        return [];
    }, [loadingDataMonthYear, dataMonthYear]);

    const monthOptions = useMemo(() => {
        if (!loadingDataMonthYear && dataMonthYear?.dimReportDateOption?.success) {
            const uniqueMonths = Array.from(new Set(dataMonthYear?.dimReportDateOption?.options?.map(option => option.month)));
            return uniqueMonths.map(month => ({
                label: `Tháng ${month}`,
                value: month
            }));
        }
        return [];
    }, [loadingDataMonthYear, dataMonthYear]);

    const year = useMemo(() => {
        return params?.year || currentYear
    }, [params?.year, currentYear])

    const month = useMemo(() => {
        return params?.month || currentMonth + 1
    }, [params?.month, currentMonth])

    const fact_plan_report_id = useMemo(() => {
        if (!loadingDataMonthYear && dataMonthYear?.dimReportDateOption?.success) {
            return dataMonthYear?.dimReportDateOption?.options?.find(item => item?.year == year && item?.month == month)?.id
        }
        return null
    }, [dataMonthYear, loadingDataMonthYear, params?.year, params?.month, year, month])

    const handleExport = async () => {
        const { data } = await vrExportFactPlanReport({
            variables: {
                fact_plan_report_id,
                store_id: currentStore?.value
            }
        })
        if (data?.vrExportFactPlanReport?.success) {
            addToast(formatMessage({ defaultMessage: 'Xuất file báo cáo tháng thành công' }), { appearance: 'success' })
            saveAs(data?.vrExportFactPlanReport?.link, `Baocao_${month}/${year}`)
        } else {
            addToast(data?.vrExportFactPlanReport?.message || formatMessage({ defaultMessage: 'Xuất file báo cáo tháng thất bại' }), { appearance: 'success' })
        }
    }

    const variables = useMemo(() => {
        return {
            fact_plan_report_id, store_id: currentStore?.value
        }
    }, [fact_plan_report_id, currentStore])

    const isEditable = useMemo(() => {
        if (params?.editable) {
            return !!params?.editable
        }
        return false
    }, [params?.editable])
    return (
        <Card>
            {openImport && <ImportFileDialog
                uploadFile={openImport}
                onHide={() => setOpenImport(false)}
                setDataResult={setDataResult}
                propStore={currentStore}
                propMonth={month}
                propYear={year}
            />}
            {updateReportMultiple && <UpdateReportMultiple
                updateReport={updateReportMultiple}
                onHide={() => setUpdateReportMultiple(false)}
                variables={variables}
                month={month}
                year={year}
                currentStore={currentStore}
            />}
            {dataResult && <ModalResult result={dataResult} onHide={() => setDataResult(null)} />}
            <LoadingDialog show={loadingVrExportFactPlanReport} />
            <CardBody>

                <div className='row mt-3'>
                    <div className={'col-4'}>
                        <div className='d-flex align-items-center'>
                            <span className="mr-4" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Gian hàng' })}</span>
                            <ReSelectStandalone
                                value={currentStore}
                                options={optionsStore}
                                className='w-100 select-report-custom'
                                placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                                isLoading={loadingStore}
                                isDisabled={isEditable}
                                onChange={value => {
                                    let queryParams = { ...params, store: value?.value };
                                    history.push(`/report/managment?${queryString.stringify(queryParams)}`)
                                }}
                                formatOptionLabel={(option) => {
                                    return (
                                        <div className="tw-flex tw-items-center">
                                            {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                                            <span>{option.label}</span>
                                        </div>
                                    );
                                }}
                            />
                        </div>
                    </div>
                    <div className={'col-4'}>
                        <div className='d-flex align-items-center'>
                            <span className="mr-4" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Năm' })}</span>
                            <ReSelectStandalone
                                value={!!params?.year ? yearOptions?.find(
                                    year => {
                                        return year?.value == params?.year
                                    }
                                ) : { label: currentYear, value: currentYear }}
                                options={yearOptions}
                                isDisabled={isEditable}
                                className='w-100 select-report-custom'
                                placeholder={formatMessage({ defaultMessage: 'Năm' })}
                                onChange={value => {
                                    let queryParams
                                    if (value?.value == currentYear) {
                                        queryParams = { ...params, year: currentYear, month: currentMonth + 1 };
                                    } else {
                                        queryParams = { ...params, year: value?.value };
                                    }
                                    history.push(`/report/managment?${queryString.stringify(queryParams)}`)
                                }}
                            />
                        </div>
                    </div>
                    <div className={'col-4'}>
                        <div className='d-flex align-items-center'>
                            <span className="mr-4" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Tháng' })}</span>
                            <ReSelectStandalone
                                value={!!params?.month ? monthOptions?.find(
                                    month => {
                                        return month?.value == params?.month
                                    }
                                ) : { label: `Tháng ${currentMonth + 1}`, value: currentMonth + 1 }}
                                isDisabled={isEditable}
                                options={monthOptions}
                                className='w-100 select-report-custom'
                                placeholder={formatMessage({ defaultMessage: 'Tháng' })}
                                onChange={value => {
                                    let queryParams = { ...params, month: value?.value };
                                    history.push(`/report/managment?${queryString.stringify(queryParams)}`)
                                }}
                            />
                        </div>
                    </div>
                </div>
                {!isEditable && <AuthorizationWrapper keys={['report_management_action']}>
                    <div className='row mt-3 d-flex justify-content-end'>
                        {/* <Button
                            variant="primary"
                            size="default"
                            className="mr-4"
                            disabled={isDisableButton}
                            onClick={() => {
                                setOpenImport(true)
                            }}
                        >
                            {formatMessage({ defaultMessage: 'Nhập kế hoạch' })}
                        </Button> */}
                        <Button
                            variant="outline"
                            size="default"
                            className="mr-4"
                            disabled={isDisableButton}
                            onClick={() => {
                                // setUpdateReportMultiple(true)
                                let queryParams = { ...params, editable: 1 };
                                history.push(`/report/managment?${queryString.stringify(queryParams)}`)
                            }}
                        >
                            {formatMessage({ defaultMessage: 'Cập nhật thông tin' })}
                        </Button>
                        <Button
                            variant="outline"
                            size="default"
                            className="mr-4"
                            disabled={!currentStore || !fact_plan_report_id || isDisableButton}
                            onClick={() => {
                                handleExport()
                            }}
                        >
                            {formatMessage({ defaultMessage: 'Xuất Excel báo cáo' })}
                        </Button>
                        <OverlayTrigger
                            placement='bottom'
                            overlay={
                                <Tooltip>
                                    <span>
                                        {formatMessage({ defaultMessage: 'Hệ thống sẽ gửi mail theo bộ lọc đã chọn' })}
                                    </span>
                                </Tooltip>
                            }
                        >
                            <Button
                                variant="outline"
                                size="default"
                                className="mr-4"
                                disabled={!currentStore || !fact_plan_report_id || isDisableButton}
                                onClick={() => {
                                    let queryParams = { store: currentStore?.value, month: month, year: year };
                                    history.push(`/report/send-email?${queryString.stringify(queryParams)}`)
                                }}
                            >
                                {formatMessage({ defaultMessage: 'Gửi email' })}
                            </Button>
                        </OverlayTrigger>

                    </div>
                </AuthorizationWrapper>}
            </CardBody>
        </Card>
    )
});
