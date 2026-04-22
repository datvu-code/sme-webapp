import { Field, FieldArray, getIn, useFormikContext } from "formik";
import React from "react";
import { InputVertical } from "../../../../../../_metronic/_partials/controls";
import { PlusIcon } from "../../../icons";
import {
  ADS_RULE_CONSTANT,
  initValuesAutoBudgetConfigItem,
} from "../../constants";
import { useExcludeOptions } from "../../hooks";
import { ADS_RULE_SCRIPT, AUTO_CONFIG_GROUP } from "../AdsRuleScript";
import { SortList, SortListItem } from "../SortableList";
import { BudgetScheduleList } from "./BudgetScheduleList";
import { BudgetScheduleExclusionFields } from "./BudgetScheduleExclusionFields";
import { useIntl } from "react-intl";

const AutoBudgetConfigList = () => {
  const { values, setFieldValue } = useFormikContext();
  const list = values[ADS_RULE_SCRIPT.auto_budget_config_items] || [];
  const { formatMessage } = useIntl();
  const budget_config_items = ADS_RULE_SCRIPT.auto_budget_config_items;

  const {
    excludeMonthOptions,
    excludeDayOptions,
    excludeWeekOptions,
  } = useExcludeOptions();

  const handleAdd = (arrayHelpers) => {
    const newPriority = list.length + 1;
    arrayHelpers.push({
      ...initValuesAutoBudgetConfigItem,
      id: `${Date.now()}-${Math.random()}`,
      [AUTO_CONFIG_GROUP.priority]: newPriority,
      [AUTO_CONFIG_GROUP.name]: `Bộ điều kiện & hành động ${newPriority}`,
    });
  };

  const handleRemove = (id) => {
    const currentList = values[ADS_RULE_SCRIPT.auto_budget_config_items] || [];
    if (currentList.length <= 1) {
      return;
    }
    const index = currentList.findIndex((item) => item.id === id);
    if (index >= 0) {
      const newList = currentList
        .filter((item) => item.id !== id)
        .map((item, idx) => ({
          ...item,
          [AUTO_CONFIG_GROUP.priority]: idx + 1,
        }));
      setFieldValue(budget_config_items, newList);
    }
  };

  const handleSortEnd = (newItems) => {
    setFieldValue(budget_config_items, newItems);
  };

  return (
    <FieldArray
      name={budget_config_items}
      render={(arrayHelpers) => (
        <div>
          {list.length > 0 && (
            <SortList
              items={list}
              onSortEnd={handleSortEnd}
              onRemove={(id) => handleRemove(id, arrayHelpers)}
              priorityFieldName={AUTO_CONFIG_GROUP.priority}
            >
              <SortListItem
                deleteProps={{ disabled: list.length <= 1 }}
                toolTipContent="Bộ có ưu tiên cao hơn sẽ được thực hiện trước"
                header={({ index }) => {
                  const fieldName = `${budget_config_items}[${index}].${AUTO_CONFIG_GROUP.name}`;

                  return (
                    <div className="ml-2">
                      <Field
                        name={fieldName}
                        render={({ field, form }) => {
                          const error = getIn(form.errors, field.name);
                          const isTouched = getIn(form.touched, field.name);

                          return (
                            <div style={{ width: "240px" }}>
                              <InputVertical
                                field={field}
                                form={{
                                  ...form,
                                  errors: { [field.name]: error },
                                  touched: { [field.name]: isTouched },
                                }}
                                maxLength={
                                  ADS_RULE_CONSTANT.AUTO_BUDGET_CONFIG_NAME_MAX_LENGTH
                                }
                                absolute={true}
                              />
                            </div>
                          );
                        }}
                      />
                    </div>
                  );
                }}
              >
                {({ index }) => (
                  <div>
                    <BudgetScheduleExclusionFields
                      fieldPrefix={`${budget_config_items}[${index}]`}
                      baseFieldName={budget_config_items}
                      index={index}
                      excludeMonthOptions={excludeMonthOptions}
                      excludeWeekOptions={excludeWeekOptions}
                      excludeDayOptions={excludeDayOptions}
                      description={formatMessage({
                        defaultMessage:
                          "Quy tắc sẽ không áp dụng trong khoảng thời gian này",
                      })}
                    />

                    <div
                      style={{
                        borderTop: "1px solid #dee2e6",
                        marginTop: "1rem",
                        marginBottom: "1rem",
                      }}
                    ></div>
                    <BudgetScheduleList
                      index={index}
                      fieldPrefix={`${budget_config_items}[${index}]`}
                      baseFieldName={budget_config_items}
                    />
                  </div>
                )}
              </SortListItem>
            </SortList>
          )}

          <button
            type="button"
            onClick={() => handleAdd(arrayHelpers)}
            className="btn btn-secondary w-100 mt-2"
          >
            <PlusIcon className="mr-2" />
            Thêm bộ cấu hình ngân sách
          </button>
        </div>
      )}
    />
  );
};

export { AutoBudgetConfigList };
