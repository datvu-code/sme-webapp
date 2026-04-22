import { useCallback } from 'react';
import {
  handleMoveCollection,
  handleDeleteCollection,
  handleUpdateCollection,
  handleCloneCollection,
} from '../../api/collections/mutation';

export const useCollectionActions = ({
  refetchCollections,
  addToast,
  formatMessage,
}) => {

  const handleDelete = useCallback(async (record) => {
    try {
      const result = await handleDeleteCollection(
        record.id,
        (errorMessage) => {
          if (addToast && formatMessage) {
            addToast(errorMessage, { appearance: 'error' });
          }
        }
      );

      if (result && result.result) {
        if (addToast && formatMessage) {
          const successMessage = result.message || 
            formatMessage({ defaultMessage: 'Xóa collection thành công' });
          addToast(successMessage, { appearance: 'success' });
        }
        // Refetch collections after delete
        if (refetchCollections) {
          refetchCollections();
        }
        return true;
      } else {
        // Failed - result không có giá trị hoặc null
        const errorMessage = result?.message || 
          formatMessage({ defaultMessage: 'Xóa collection thất bại' });
        if (addToast && formatMessage) {
          addToast(errorMessage, { appearance: 'error' });
        }
        return false;
      }
    } catch (error) {
      const errorMessage = error.message || 'Xóa collection thất bại';
      if (addToast && formatMessage) {
        addToast(errorMessage, { appearance: 'error' });
      }
      return false;
    }
  }, [addToast, formatMessage, refetchCollections]);

  const handleCopy = useCallback(async (record) => {
    try {
      const result = await handleCloneCollection(
        record.id,
        (errorMessage) => {
          if (addToast && formatMessage) {
            addToast(errorMessage, { appearance: 'error' });
          }
        }
      );

      if (result && result.success) {
        const successMessage =
          formatMessage({ defaultMessage: 'Sao chép collection thành công' });
        if (addToast && formatMessage) {
          addToast(successMessage, { appearance: 'success' });
        }
        if (refetchCollections) {
          refetchCollections();
        }
        return true;
      } else {
        const errorMessage =
          result?.message ||
          formatMessage({ defaultMessage: 'Sao chép collection thất bại' });
        if (addToast && formatMessage) {
          addToast(errorMessage, { appearance: 'error' });
        }
        return false;
      }
    } catch (error) {
      const errorMessage = error.message || 'Sao chép collection thất bại';
      if (addToast && formatMessage) {
        addToast(errorMessage, { appearance: 'error' });
      }
      return false;
    }
  }, [addToast, formatMessage, refetchCollections]);

  const handleStatusChange = useCallback(async (recordId, checked) => {
    try {
      const result = await handleUpdateCollection(
        {
          id: recordId,
          isPrivate: !checked,
        },
        (errorMessage) => {
          if (addToast && formatMessage) {
            addToast(errorMessage, { appearance: 'error' });
          }
        }
      );

      if (result) {
        // Success
        if (addToast && formatMessage) {
          addToast(
            formatMessage({ defaultMessage: 'Cập nhật trạng thái thành công' }),
            { appearance: 'success' }
          );
        }
        // Refetch collections after update
        if (refetchCollections) {
          refetchCollections();
        }
        return true;
      } else {
        // Failed
        const errorMessage = formatMessage({ defaultMessage: 'Cập nhật trạng thái thất bại' });
        if (addToast && formatMessage) {
          addToast(errorMessage, { appearance: 'error' });
        }
        return false;
      }
    } catch (error) {
      const errorMessage = error.message || 'Cập nhật trạng thái thất bại';
      if (addToast && formatMessage) {
        addToast(errorMessage, { appearance: 'error' });
      }
      return false;
    }
  }, [addToast, formatMessage, refetchCollections]);

  const handleMove = useCallback(async (collectionId, moveData) => {
    try {
      const { parentId, index } = moveData;
      
      const result = await handleMoveCollection(
        {
          collectionId,
          parentId,
          index,
        },
        (errorMessage) => {
          if (addToast && formatMessage) {
            addToast(errorMessage, { appearance: 'error' });
          }
        }
      );

      if (result) {
        if (addToast && formatMessage) {
          addToast(
            formatMessage({ defaultMessage: 'Di chuyển collection thành công' }),
            { appearance: 'success' }
          );
        }
        // Refetch collections after move
        if (refetchCollections) {
          refetchCollections();
        }
        return true;
      }
      return false;
    } catch (error) {
      const errorMessage = error.message || 'Di chuyển collection thất bại';
      if (addToast && formatMessage) {
        addToast(errorMessage, { appearance: 'error' });
      }
      return false;
    }
  }, [addToast, formatMessage, refetchCollections]);

  return {
    handleDelete,
    handleCopy,
    handleStatusChange,
    handleMove,
  };
};
