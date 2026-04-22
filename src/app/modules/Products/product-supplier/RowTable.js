import React from 'react';
import { TooltipWrapper } from '../../Finance/payment-reconciliation/common/TooltipWrapper';
import { useIntl } from 'react-intl';
import { formatNumberToCurrency } from '../../../../utils';
import { useSelector } from 'react-redux';
import { useToasts } from 'react-toast-notifications';
import {useHistory} from 'react-router-dom'
import mutate_updateSupplier from '../../../../graphql/mutate_updateSupplier';
import { useMutation } from '@apollo/client';
import LoadingDialog from '../../FrameImage/LoadingDialog';

const RowTable = ({ supplier, refetch }) => {
    const { formatMessage } = useIntl();
    const user = useSelector((state) => state.auth.user);
    const { addToast } = useToasts();
    const history = useHistory()
    const [updateSupplier, { loading: loadingUpdateSupplier }] = useMutation(mutate_updateSupplier, { awaitRefetchQueries: true, refetchQueries: ['sme_suplliers', 'sme_suppliers_aggregate', 'sme_suppliers_by_pk'] });
    return (
        <>
        <LoadingDialog show={loadingUpdateSupplier} />
        <tr key={supplier?.id}>
            <td>{supplier?.name}</td>
            <td>{supplier?.phone || '--'}</td>
            <td>{supplier?.address || '--'}</td>
            <td>{supplier?.total_purchase_order || '0'}</td>
            <td className='text-center'>
                <span className="switch" style={{ transform: 'scale(0.8)', justifyContent: 'center' }}>
                    <label>
                    <input
                        type={'checkbox'}
                        disabled={!!supplier?.is_default}
                        style={{ background: '#F7F7FA', border: 'none' }}
                        checked={!!supplier?.is_default}
                        onChange={async () => {
                            let { data } = await updateSupplier({
                                variables: {
                                    address: supplier?.address,
                                    code: supplier?.code,
                                    name: supplier?.name,
                                    phone: supplier?.phone,
                                    id: +supplier?.id,
                                    isDefault: supplier?.is_default ? false : true
                                },
                            });
                            if (data?.updateSupplier?.success) {
                                addToast('Cập nhật nhà cung cấp thành công',{ appearance: 'success' });
                                refetch()
                            } else {
                                addToast(data?.updateSupplier?.message || 'Cập nhật nhà cung cấp không thành công', { appearance: 'error' });
                            }
                        }}
                    />
                    <span></span>
                    </label>
                </span>
            </td>
            <td className="text-center">
                <span onClick={() => {
                    history.push('/products/supplier-mutate', {
                        title: formatMessage({ defaultMessage: 'Cập nhật nhà cung cấp' }),
                        typeAction: 'UPDATE_SUPPLIER',
                        id: supplier?.id
                    })
                }} className="text-primary cursor-pointer">
                    {formatMessage({ defaultMessage: 'Cập nhật' })}
                </span>
            </td>
        </tr>
        </>
    );
};

export default RowTable;
