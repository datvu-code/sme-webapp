import React, { useState } from "react";
import {
  SortableContainer,
  SortableElement,
  SortableHandle,
} from "react-sortable-hoc";
import { arrayMoveImmutable as arrayMove } from "array-move";
import styles from "../styles/MutationAdsRuleForm.module.css";
import { MoveIcon2, TrashIcon, ArrowUp, InfoOulineIcon } from "../../icons";
import {
  Collapse as BsCollapse,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";

export const DragHandle = SortableHandle(() => (
  <div style={{ cursor: "grab" }}>
    <MoveIcon2 />
  </div>
));

const SortableItemWrapper = SortableElement(({ children }) => (
  <div className="mb-3">{children}</div>
));

const SortableListContainer = SortableContainer(({ children }) => (
  <div>{children}</div>
));

export const SortList = ({
  items,
  onSortEnd,
  children,
  helperClass,
  onRemove,
  priorityFieldName = "priority",
  ...rest
}) => {
  const [isSorting, setIsSorting] = useState(false);

  const handleSortStart = () => {
    setIsSorting(true);
  };

  const handleSortEnd = ({ oldIndex, newIndex }) => {
    setIsSorting(false);
    if (oldIndex === newIndex) return;
    const newItems = arrayMove(items, oldIndex, newIndex);
    const updatedItems = newItems.map((item, index) => ({
      ...item,
      [priorityFieldName]: index + 1,
    }));
    onSortEnd(updatedItems);
  };

  const child = React.Children.only(children);

  return (
    <div className={ `cc-body ${isSorting ? 'sorting-active' : ''}`}>
      <SortableListContainer
        onSortStart={handleSortStart}
        onSortEnd={handleSortEnd}
        useDragHandle
        lockAxis="y"
        helperClass={helperClass || styles.draggingRow}
        hideSortableGhost
        distance={5}
        {...rest}
      >
        {items.map((item, index) => (
          <SortableItemWrapper key={item.id || `item-${index}`} index={index}>
            {React.cloneElement(child, {
              index,
              item,
              onRemove,
              priorityFieldName,
            })}
          </SortableItemWrapper>
        ))}
      </SortableListContainer>
    </div>
  );
};

export const SortListItem = ({
  children,
  item,
  index,
  onRemove,
  deleteProps,
  toolTipContent,
  header,
  priorityFieldName = "priority",
}) => {
  const priority = item?.[priorityFieldName] ?? index + 1;
  const [open, setOpen] = useState(true);

  const handleToggle = () => {
    setOpen(!open);
  };

  return (
    <div className="border rounded mb-2 p-4" style={{ borderColor: "#9e9999" }}>
      <div className="d-flex align-items-center">
        <div className="d-flex align-items-center">
          <DragHandle />
          <span className="badge badge-primary ml-2">
            Ưu tiên {priority}
            <OverlayTrigger
              placement="top"
              show={!!toolTipContent}
              overlay={
                <Tooltip
                  style={{
                    maxWidth: "200px",
                    wordWrap: "break-word",
                    whiteSpace: "normal",
                  }}
                  id="sort-list-item-tooltip"
                >
                  {toolTipContent}
                </Tooltip>
              }
            >
              <span
                className="ml-2"
                style={{ cursor: "pointer", fontSize: "16px" }}
              >
                <InfoOulineIcon />
              </span>
            </OverlayTrigger>
          </span>
          {typeof header === "function" ? header({ item, index }) : header}
        </div>
        <div className="ml-auto d-flex align-items-center">
          <button
            {...deleteProps}
            type="button"
            className="btn btn-link p-0 mr-4"
            onClick={() => onRemove && onRemove(item.id)}
          >
            <TrashIcon className="text-danger" />
          </button>
          <button
            type="button"
            className="p-0"
            style={{
              background: "none",
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.2s ease",
            }}
            onClick={handleToggle}
          >
            <ArrowUp />
          </button>
        </div>
      </div>
      <BsCollapse in={open}>
        <div className="mt-4">{children && children({ item, index })}</div>
      </BsCollapse>
    </div>
  );
};
