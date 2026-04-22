import React, { useEffect } from 'react';
import { Card, CardBody } from '../../../../_metronic/_partials/controls';
import { useSubheader } from '../../../../_metronic/layout';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import FacetHeader from './components/FacetHeader';
import FacetTable from './components/FacetTable';
import { FacetProvider } from '../context/FacetContext';

const WebsiteFacetsContent = () => {
    const { formatMessage } = useIntl();
    const subheader = useSubheader();
    const title = formatMessage({ defaultMessage: 'Danh sách Facet' });

    useEffect(() => {
        subheader.setTitle(title);
    }, [subheader, title]);

    return (
        <>
            <Helmet>
                <title>{title} - UpS</title>
                <meta name="description" content={`${title} - UpS`} />
            </Helmet>
            <Card>
                <CardBody>
                    <FacetHeader />
                    <FacetTable />
                </CardBody>
            </Card>
        </>
    );
};

const WebsiteFacetsListPage = () => {
    return (
        <FacetProvider>
            <WebsiteFacetsContent />
        </FacetProvider>
    );
};

export default WebsiteFacetsListPage;