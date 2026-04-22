import React, { useMemo, useCallback, useState } from 'react';
import { useIntl } from 'react-intl';
import { useToasts } from 'react-toast-notifications';
import { useLocation, useHistory } from 'react-router-dom';
import queryString from 'querystring';
import { Card, CardBody } from '../../../../_metronic/_partials/controls';
import Pagination from '../../../../components/Pagination';
import CollectionHeader from './components/CollectionHeader';
import CollectionActionBar from './components/CollectionActionBar';
import CollectionTable from './components/CollectionTable';
import ModalMoveCollection from './components/ModalMoveCollection';
import ConfirmDialog from './components/ConfirmDialog';
import { useCollectionData, useCollectionActions } from './hooks';
import LoadingDialog from '../../ProductsStore/product-new/LoadingDialog';

const WebsiteCollectionsList = () => {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();
  const location = useLocation();
  const history = useHistory();
  
  // Parse URL params
  const params = useMemo(() => {
    const qsParams = queryString.parse(location.search.slice(1));
    return {
      page: Number(qsParams.page) || 1,
      limit: Number(qsParams.limit) || 25,
      search: qsParams.search || '',
    };
  }, [location.search]);

  // Fetch and transform collection data
  const collectionData = useCollectionData(params);

  // Collection actions
  const collectionActions = useCollectionActions({
    refetchCollections: collectionData.refetch,
    addToast,
    formatMessage,
  });

  const handleCreateClick = useCallback(() => {
    history.push('/website/collections/create');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Modal Move Collection state
  const [moveModalShow, setMoveModalShow] = useState(false);
  const [currentMoveCollection, setCurrentMoveCollection] = useState(null);

  // Confirm Dialog state
  const [confirmDialog, setConfirmDialog] = useState({ show: false, title: '', record: null });

  // Handle open move modal
  const handleOpenMoveModal = useCallback((record) => {
    setCurrentMoveCollection(record);
    setMoveModalShow(true);
  }, []);

  // Handle close move modal
  const handleCloseMoveModal = useCallback(() => {
    setMoveModalShow(false);
    setCurrentMoveCollection(null);
  }, []);

  // Handle confirm move
  const handleConfirmMove = useCallback(async (moveData) => {
    if (!currentMoveCollection) return;
    
    const success = await collectionActions.handleMove(
      currentMoveCollection.id,
      moveData
    );
    
    if (success) {
      handleCloseMoveModal();
    }
  }, [currentMoveCollection, collectionActions, handleCloseMoveModal]);

  // Handle delete with confirmation
  const handleDeleteClick = useCallback((record) => {
    setConfirmDialog({
      show: true,
      title: formatMessage(
        { defaultMessage: 'Bạn có chắc chắn muốn xóa collection "{name}" không?' },
        { name: record.name }
      ),
      record: record
    });
  }, [formatMessage]);

  // Handle confirm delete
  const handleConfirmDelete = useCallback(async () => {
    if (!confirmDialog.record) return;
    
    await collectionActions.handleDelete(confirmDialog.record);
    setConfirmDialog({ show: false, title: '', record: null });
  }, [confirmDialog.record, collectionActions]);

  // Handle close confirm dialog
  const handleCloseConfirmDialog = useCallback(() => {
    setConfirmDialog({ show: false, title: '', record: null });
  }, []);

  // Calculate count (number of items on current page)
  const count = useMemo(() => {
    return collectionData.collections?.length || 0;
  }, [collectionData.collections]);

  return (
    <Card>
      <CardBody>
        <LoadingDialog show={collectionData.loading} />
        <CollectionHeader />
        <CollectionActionBar
          onCreateClick={handleCreateClick}
        />
        <CollectionTable
          data={collectionData.collections}
          onDelete={handleDeleteClick}
          onCopy={collectionActions.handleCopy}
          onStatusChange={collectionActions.handleStatusChange}
          onMove={handleOpenMoveModal}
        />

        {/* Modal Move Collection */}
        <ModalMoveCollection
          show={moveModalShow}
          onHide={handleCloseMoveModal}
          onConfirm={handleConfirmMove}
          collections={collectionData.collections}
          currentCollectionId={currentMoveCollection?.id}
        />

        {/* Confirm Dialog for Delete */}
        <ConfirmDialog
          show={confirmDialog.show}
          title={confirmDialog.title}
          action={handleConfirmDelete}
          onHide={handleCloseConfirmDialog}
        />
        
        {/* Pagination */}
        {collectionData.collections?.length > 0 && (
          <div style={{ marginLeft: '-0.75rem', marginRight: '-0.75rem' }}>
            <Pagination
              page={params.page}
              totalPage={collectionData.totalPage}
              loading={collectionData.loading}
              limit={params.limit}
              totalRecord={collectionData.totalRecord}
              count={count}
              basePath={location.pathname}
              isShowEmpty={false}
            />
          </div>
        )}
      </CardBody>
    </Card>
  );
};

export default WebsiteCollectionsList;
