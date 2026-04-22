import React, { useLayoutEffect, useState, useMemo } from 'react';
import { useSubheader } from '../../../../_metronic/layout';
import { useIntl } from 'react-intl';
import { Helmet } from 'react-helmet';
import SVG from 'react-inlinesvg';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import { useLocation } from 'react-router-dom';
import mutate_userCreateWarehouse from '../../../../graphql/mutate_userCreateWarehouse';
import { useMutation } from '@apollo/client';
import LoadingDialog from '../../ProductsStore/product-new/LoadingDialog';
import WarehouseCreateView from './components/WarehouseCreateView';
import mutate_update_sme_warehouses_by_pk from '../../../../graphql/mutate_update_sme_warehouses_by_pk';
import { typesAction } from "./constant";


const WarehouseCreate = () => {
    const { setBreadcrumbs } = useSubheader();
    const { formatMessage } = useIntl();
    const location = useLocation();
    const [dialogWh, setDialogWh] = useState({
        isOpen: false,
        title: '',
        typeAction: '',
        infoWh: {}
    })
    //Mutations go here
    const [mutate_insertWarehouse, { loading: loadingCreateWh }] = useMutation(mutate_userCreateWarehouse, { awaitRefetchQueries: true, refetchQueries: ['smeWarehouse'] });

    const [mutateUpdateWarehouse, { loading: loadingUpdateWh }] = useMutation(mutate_update_sme_warehouses_by_pk, { awaitRefetchQueries: true, refetchQueries: ['smeWarehouse'] });
    //Mutation end here
    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: ' Danh sách kho' }),
            },
            {
                title: location.state.title,
            },
        ]);
    }, [location.state]);

    useMemo(() => {
        setDialogWh({
            ...dialogWh,
            isOpen: location?.state?.isOpen,
            title: location?.state?.title,
            typeAction: location?.state?.typeAction,
            infoWh: location?.state?.infoWh
        })
    }, [location.state]);

    return (
        <>
            <Helmet
                titleTemplate={formatMessage(
                    { defaultMessage: `Danh sách kho {key}` },
                    { key: ' - UpS' }
                )}
                defaultTitle={formatMessage(
                    { defaultMessage: `Danh sách kho {key}` },
                    { key: ' - UpS' }
                )}
            >
                <meta
                    name="description"
                    content={formatMessage(
                        { defaultMessage: `Danh sách kho {key}` },
                        { key: ' - UpS' }
                    )}
                />
            </Helmet>
            <LoadingDialog loading={loadingCreateWh || loadingUpdateWh} />
            {!!dialogWh?.isOpen && <WarehouseCreateView mutate={dialogWh.typeAction == typesAction['CREATE_WAREHOUSE'] ? mutate_insertWarehouse : mutateUpdateWarehouse} dialogWh={dialogWh} setDialogWh={setDialogWh} />}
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

export default WarehouseCreate;
