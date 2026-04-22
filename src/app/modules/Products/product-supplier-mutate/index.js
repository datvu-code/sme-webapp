import React, { useLayoutEffect, useState, useMemo } from 'react';
import { useSubheader } from '../../../../_metronic/layout';
import { useIntl } from 'react-intl';
import { Helmet } from 'react-helmet';
import SVG from 'react-inlinesvg';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import { useLocation } from 'react-router-dom';
import { useMutation } from '@apollo/client';
import LoadingDialog from '../../ProductsStore/product-new/LoadingDialog';
import SupplierMutateView from './components/SupplierMutateView';
import mutate_createSupplier from '../../../../graphql/mutate_createSupplier';
import mutate_updateSupplier from '../../../../graphql/mutate_updateSupplier';


const SupplierMutate = () => {
    const { setBreadcrumbs } = useSubheader();
    const { formatMessage } = useIntl();
    const location = useLocation();
    const [supplier, setSupplier] = useState({
        title: '',
        typeAction: '',
        id: null
    })
    //Mutations go here
    const [createSupplier, { loading: loadingCreateSupplier }] = useMutation(mutate_createSupplier, { awaitRefetchQueries: true, refetchQueries: ['sme_suplliers', 'sme_suppliers_aggregate', 'sme_suppliers_by_pk'] });

    const [updateSupplier, { loading: loadingUpdateSupplier }] = useMutation(mutate_updateSupplier, { awaitRefetchQueries: true, refetchQueries: ['sme_suplliers', 'sme_suppliers_aggregate', 'sme_suppliers_by_pk'] });
    //Mutation end here
    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: 'Nhà cung cấp' }),
            },
            {
                title: location.state.title,
            },
        ]);
    }, [location.state]);

    useMemo(() => {
        setSupplier({
            ...supplier,
            title: location?.state?.title,
            typeAction: location?.state?.typeAction,
            id: location?.state?.id
        })
    }, [location.state]);
    console.log(location?.state)

    return (
        <>
            <Helmet
                titleTemplate={formatMessage(
                    { defaultMessage: `Nhà cung cấp {key}` },
                    { key: ' - UpS' }
                )}
                defaultTitle={formatMessage(
                    { defaultMessage: `Nhà cung cấp {key}` },
                    { key: ' - UpS' }
                )}
            >
                <meta
                    name="description"
                    content={formatMessage(
                        { defaultMessage: `Nhà cung cấp {key}` },
                        { key: ' - UpS' }
                    )}
                />
            </Helmet>
            <LoadingDialog loading={loadingCreateSupplier || loadingUpdateSupplier} />
            <SupplierMutateView mutate={supplier.typeAction == 'CREATE_SUPPLIER' ? createSupplier : updateSupplier} supplier={supplier} setSupplier={setSupplier} />
            <div
                id="kt_scrolltop1"
                className="scrolltop"
                style={{ bottom: 80 }}
                onClick={() => {
                    window.scrollTo({
                        letf: 0,
                        top: document.body.scrollHeight,
                        behavior: 'smooth',
                    });
                }}
            >
                <span className="svg-icon">
                    <SVG
                        src={toAbsoluteUrl(
                            '/media/svg/icons/Navigation/Down-2.svg'
                        )}
                        title={' '}
                    ></SVG>
                </span>{' '}
            </div>
        </>
    );
};

export default SupplierMutate;
