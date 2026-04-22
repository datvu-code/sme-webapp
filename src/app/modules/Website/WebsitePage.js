import React, { useEffect } from 'react'
import { Switch } from 'react-router-dom';
import { ContentRoute } from '../../../_metronic/layout';
import WebsiteContentPage from './website-content-page-list';
import { useSubheader } from '../../../_metronic/layout';
import { useIntl } from 'react-intl';
import WebsiteCreateContentPageForm from './website-create-content-page';
import WebsiteFacetsListPage from './website-facets-list';
import WebsiteCreateFacetPage from './website-create-facet';
import WebsiteEditFacetPage from './website-edit-facet';
import WebsiteCollectionsList from './website-collections-list';
import CollectionFormPage from './website-collections-list/collection-form';
import WebsiteEditContentPage from './website-edit-content-page';
import WebsiteConfigPage from './website-config';
import WebsiteDomainPage from './website-domain';

const WebsitePage = () => {
    const subHeader = useSubheader();
    const { formatMessage } = useIntl();

    useEffect(() => {
        subHeader.setTitle(formatMessage({ defaultMessage: "Website" }));
    }, [subHeader, formatMessage]);

    return (
        <Switch>
            <ContentRoute path="/website/content-page/create" component={WebsiteCreateContentPageForm} roles={['website_management_create']} />
            <ContentRoute path="/website/content-page/edit/:id" component={WebsiteEditContentPage} roles={['website_management_create']} />
            <ContentRoute path="/website/content-page" component={WebsiteContentPage} roles={['website_management_view']} />

            <ContentRoute path="/website/facets" component={WebsiteFacetsListPage} roles={['website_management_create']} />
            <ContentRoute path="/website/create-facet" component={WebsiteCreateFacetPage} roles={['website_management_create']} />
            <ContentRoute path="/website/edit-facet/:id" component={WebsiteEditFacetPage} roles={['website_management_create']} />
            <ContentRoute path="/website/collections/create" component={CollectionFormPage} />
            <ContentRoute path="/website/collections/edit/:id" component={CollectionFormPage} />
            <ContentRoute path="/website/collections" component={WebsiteCollectionsList} roles={['website_management_view']} />
            <ContentRoute path="/website/config" component={WebsiteConfigPage} roles={['website_management_view']} />
            <ContentRoute path="/website/domain" component={WebsiteDomainPage} roles={['website_management_view']} />
        </Switch>
    )
}

export default WebsitePage;
