import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import mutate_userUpdateProductWarningExpired from '../../../../../graphql/mutate_userUpdateProductWarningExpired';
import { useMutation, useQuery } from '@apollo/client';
import { useToasts } from 'react-toast-notifications';
import Select from 'react-select'
import query_sme_brands from '../../../../../graphql/query_sme_brands';
import mutate_insert_sme_product_brand_mapping from '../../../../../graphql/mutate_insert_sme_product_brand_mapping';
import mutate_delete_sme_product_brand_mapping from '../../../../../graphql/mutate_delete_sme_product_brand_mapping';
import mutate_userUpdateBrandProduct from '../../../../../graphql/mutate_userUpdateBrandProduct';

const UpdateBrandDialog = ({
    showDialog,
    ids,
    onHide,
    setDataResults
}) => {
    const {formatMessage} = useIntl()
    const {addToast} = useToasts()
    const [brands, setBrands] = useState(null)
    const [mutate, {loading}] = useMutation(mutate_userUpdateBrandProduct,
        {
            refetchQueries: ['sme_catalog_product', 'sme_catalog_product_aggregate']
        }
    )

    const [mutateDelete, {loading: loadingDelete}] = useMutation(mutate_delete_sme_product_brand_mapping,
        {
            refetchQueries: ['sme_catalog_product', 'sme_catalog_product_aggregate']
        }
    )

    const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
        fetchPolicy: 'cache-and-network'
    });

    const optionBrands = useMemo(() => {
        if(!dataBrand?.sme_brands?.length) return []
        let _options = dataBrand?.sme_brands?.map(brand => {
            return { label: brand.name, value: brand.id}
        })
        return _options
    }, [dataBrand])

    return (
        <Modal
            show={showDialog}
            aria-labelledby="example-modal-sizes-title-md"
            centered
            onHide={onHide}
            backdrop={true}
            // dialogClassName={'body-dialog-connect'}
        >
            <Modal.Header>
                <Modal.Title>
                    {formatMessage({defaultMessage:'Cập nhật nhãn hàng'})}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <i
                    className="fas fa-times"
                    onClick={onHide}
                    style={{ position: 'absolute', top: -45, right: 20, fontSize: 20, cursor: 'pointer' }}
                />
                <div className='row d-flex align-items-center'>
                    <span>{formatMessage({defaultMessage: 'Tổng sản phẩm cần cập nhật nhãn hàng: '})}</span>
                    <span className='text-primary ml-4'>{ids?.length}</span>
                </div>
                <p></p>
                <div className='row'>
                    <Select
                        className='w-100'
                        isClearable
                        loading={loadingBrand}
                        placeholder={formatMessage({defaultMessage: 'Chọn nhãn quản lý'})}
                        value={brands}
                        options={optionBrands}
                        onChange={value => {
                            if (!value?.value) {
                                setBrands(null)
                                return
                            }
                            setBrands(value)
                        }}
                    />
                </div>
            </Modal.Body>
            <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                <div className="form-group">
                    <button
                        type="button"
                        onClick={onHide}
                        className="btn btn-elevate mr-3"
                        style={{ width: 100 }}
                    >
                        Hủy
                    </button>
                    <button
                        type="button"
                        onClick={async () => {
                            if (brands?.value) {
                                let {data} = await mutate({
                                    variables: {
                                        userUpdateBrandProductInput: {
                                            products: ids?.map(id => id?.id),
                                            brand_id: +brands?.value
                                        }
                                    }
                                })
                                setDataResults({
                                    total: data?.userUpdateBrandProduct?.total,
                                    total_success: data?.userUpdateBrandProduct?.total - data?.userUpdateBrandProduct?.errors?.length,
                                    errors: data?.userUpdateBrandProduct?.errors?.map(err => {
                                        const currentProduct = ids?.find(prod => prod?.id == err?.product_id)
                                        return {
                                            ...err,
                                            name: currentProduct?.name
                                        }
                                    })
                                })
                                onHide()
                            }
                        }}
                        className="btn btn-primary btn-elevate mr-3"
                        style={{ width: 100 }}
                        disabled={loading|| !brands}
                    >
                        Cập nhật
                    </button>
                </div>
            </Modal.Footer>
        </Modal >
    )
};

export default memo(UpdateBrandDialog);