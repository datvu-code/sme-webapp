import { useRef, useEffect } from 'react';
import { useFormikContext } from 'formik';
import { generateCodeFromName } from '../../../utils/generateCode';
import { COLLECTION_FORM_SCRIPT } from '../components/CollectionFormScript';

export const useSlugAutoGenerate = (isEditMode = false) => {
  const formik = useFormikContext();
  const isSlugManuallyEditedRef = useRef(false);

  // Reset flag khi ở create mode và form được reset
  useEffect(() => {
    if (!isEditMode) {
      isSlugManuallyEditedRef.current = false;
    }
  }, [isEditMode]);

  // Auto-generate slug từ name
  const nameValue = formik?.values?.[COLLECTION_FORM_SCRIPT.name];
  const slugValue = formik?.values?.[COLLECTION_FORM_SCRIPT.slug];
  
  useEffect(() => {
    if (!formik || !nameValue) return;
    
    const { setFieldValue } = formik;

    // Chỉ auto-generate khi:
    // 1. Create mode (không phải edit)
    // 2. User chưa manually edit slug
    // 3. Name có giá trị
    if (!isEditMode && !isSlugManuallyEditedRef.current && nameValue) {
      const generatedSlug = generateCodeFromName(nameValue);
      // Chỉ update nếu slug hiện tại rỗng hoặc khác với generated
      if (!slugValue || slugValue !== generatedSlug) {
        setFieldValue(COLLECTION_FORM_SCRIPT.slug, generatedSlug, false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nameValue, isEditMode]);

  // Track khi user manually edit slug
  const handleSlugChange = (value) => {
    if (value && !isEditMode) {
      isSlugManuallyEditedRef.current = true;
    }
    formik?.setFieldValue(COLLECTION_FORM_SCRIPT.slug, value);
  };

  return {
    isSlugManuallyEdited: isSlugManuallyEditedRef.current,
    handleSlugChange,
  };
};
