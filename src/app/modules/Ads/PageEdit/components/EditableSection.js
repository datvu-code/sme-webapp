import React, { useState } from "react";
import clsx from "clsx";
import styles from "../styles/EditCampaignPage.module.css";
import { EditIcon } from "../../icons";
const EditableSection = ({ children, className = "" }) => {
  const [editMode, setEditMode] = useState(false);

  return (
    <div className={clsx(styles.editableSection, className)}>
      {!editMode && (
        <button className={styles.editBtn} onClick={() => setEditMode(true)}>
          <EditIcon />
        </button>
      )}

      {children({
        editMode,
        exitEditMode: () => setEditMode(false),
      })}
    </div>
  );
};

export default EditableSection;
