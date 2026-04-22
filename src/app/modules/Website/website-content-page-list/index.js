import React from 'react'
import { Card, CardBody, Input } from '../../../../_metronic/_partials/controls';
import ContentPageTitle from './components/ContentPageTitle';
import ContentPageHeader from './components/ContentPageHeader';
import ContentPageTable from './components/ContentPageTable';
import { ContentPageProvider } from '../context/ContentPageContext';

const WebsiteContentPageContent = () => {
    return (
        <Card>
            <ContentPageTitle />
            <CardBody>
                <ContentPageHeader />
                <ContentPageTable />
            </CardBody>
        </Card>
    )
}

const WebsiteContentPage = () => {
    return (
        <ContentPageProvider>
            <WebsiteContentPageContent />
        </ContentPageProvider>
    );
}

export default WebsiteContentPage;  