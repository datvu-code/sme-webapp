import React, { Fragment, memo, useMemo } from 'react';
import { useIntl } from 'react-intl';
import { useParams } from 'react-router-dom';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import LoadingDialog from '../../../ProductsStore/product-new/LoadingDialog';
import UnifiedTagItem from '../components/UnifiedTagItem';
// đã check
const SectionUnifiedCustomerInfo = ({ data, loading, optionsProvince, optionsDistrict, show, setShow, optionsTags, optionsWard }) => {
    const params = useParams();
    const { formatMessage } = useIntl();

    const [province, district, ward] = useMemo(() => {
        if (!data) return []
        return [
            optionsProvince?.find(item => item?.value == data?.province_code)?.label,
            optionsDistrict[data?.province_code]?.find(item => item?.value == data?.district_code)?.label,
            optionsWard?.find(item => item?.value == data?.ward_code)?.label,
        ]
    }, [data, optionsProvince, optionsDistrict, optionsWard]);

    return (
        <Fragment>
            <LoadingDialog show={false} />
            {!!loading && (
                <div className='d-flex justify-content-center align-items-center my-20'>
                    <span className="spinner spinner-primary" />
                </div>
            )}
            {!loading && (
                <div className='customer-info-wrapper d-flex flex-column'>
                    <span className='txt-title d-flex mt-4 align-items-center' style={{ margin: "0 auto" }}>{data?.name || '--'}
                        <AuthorizationWrapper keys={['customer_service_show_user_info']}>
                            {/* <div
                                className='cursor-pointer ml-2'
                                onClick={() => { setShow(!show) }}
                            >
                                {show ? <Show /> : <Hide />}
                            </div> */}
                        </AuthorizationWrapper>
                    </span>
                    <span className='text-center my-4'>{data?.seller_username || '--'}</span>
                    <UnifiedTagItem
                        tags={data?.crmTag}
                        optionsTags={optionsTags}
                        unifiedId={params?.id} />
                    <div className='box-info d-flex flex-column mt-4'>
                        <div className='d-flex flex-column mb-4'>
                            <span className='text-secondary-custom mb-1'>
                                {formatMessage({ defaultMessage: 'Mã khách hàng' })}
                            </span>
                            <span>{data?.customer_code || '--'}</span>
                        </div>
                        <div className='d-flex flex-column mb-4'>
                            <span className='text-secondary-custom mb-1'>
                                {formatMessage({ defaultMessage: 'Mã số thuế' })}
                            </span>
                            <span>{data?.tax_code || '--'}</span>
                        </div>
                        <div className='d-flex flex-column mb-4'>
                            <span className='text-secondary-custom mb-1'>
                                {formatMessage({ defaultMessage: 'CCCD/CMND/Hộ chiếu' })}
                            </span>
                            <span>{data?.personal_id_code || '--'}</span>
                        </div>
                        <div className='d-flex flex-column mb-4'>
                            <span className='text-secondary-custom mb-1'>
                                {formatMessage({ defaultMessage: 'Email' })}
                            </span>
                            <span>{data?.email || '--'}</span>
                        </div>
                        <div className='d-flex flex-column mb-4'>
                            <span className='text-secondary-custom mb-1'>
                                {formatMessage({ defaultMessage: 'Số điện thoại' })}
                            </span>
                            <span>{data?.phone || '--'}</span>
                        </div>
                        <div className='d-flex flex-column mb-4'>
                            <span className='text-secondary-custom mb-1'>
                                {formatMessage({ defaultMessage: 'Tỉnh/Thành phố' })}
                            </span>
                            <span>{province || '--'}</span>
                        </div>
                        <div className='d-flex flex-column mb-4'>
                            <span className='text-secondary-custom mb-1'>
                                {formatMessage({ defaultMessage: 'Quận/Huyện' })}
                            </span>
                            <span>{district || '--'}</span>
                        </div>
                        <div className='d-flex flex-column mb-4'>
                            <span className='text-secondary-custom mb-1'>
                                {formatMessage({ defaultMessage: 'Phường/Xã' })}
                            </span>
                            <span>{ward || '--'}</span>
                        </div>
                        <div className='d-flex flex-column mb-4'>
                            <span className='text-secondary-custom mb-1'>
                                {formatMessage({ defaultMessage: 'Địa chỉ' })}
                            </span>
                            <div className='d-flex algin-items-center'>
                                <span style={{ maxWidth: '92%' }}>{data?.address || '--'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </Fragment>
    )
};

export default memo(SectionUnifiedCustomerInfo);

const Show = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye-fill" viewBox="0 0 16 16">
    <path d="M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0" />
    <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8m8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7" />
</svg>

const Hide = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye-slash-fill" viewBox="0 0 16 16">
    <path d="m10.79 12.912-1.614-1.615a3.5 3.5 0 0 1-4.474-4.474l-2.06-2.06C.938 6.278 0 8 0 8s3 5.5 8 5.5a7 7 0 0 0 2.79-.588M5.21 3.088A7 7 0 0 1 8 2.5c5 0 8 5.5 8 5.5s-.939 1.721-2.641 3.238l-2.062-2.062a3.5 3.5 0 0 0-4.474-4.474z" />
    <path d="M5.525 7.646a2.5 2.5 0 0 0 2.829 2.829zm4.95.708-2.829-2.83a2.5 2.5 0 0 1 2.829 2.829zm3.171 6-12-12 .708-.708 12 12z" />
</svg>