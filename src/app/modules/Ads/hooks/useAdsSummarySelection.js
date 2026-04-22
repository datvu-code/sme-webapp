import { useEffect, useState } from "react";
import { MEASURE_OPTION, TYPE_CAMPAIGN_OPTION } from "../constants";

const useAdsSummarySelection = () => {
  const [typeCampaign, setTypeCampaign] = useState(TYPE_CAMPAIGN_OPTION[0]);

  const [selectedMeasure1, setSelectedMeasure1] = useState(null);
  const [selectedMeasure2, setSelectedMeasure2] = useState(null);
  const [lastReplaced, setLastReplaced] = useState(null);

  useEffect(() => {
    if (!selectedMeasure1 && !selectedMeasure2 && MEASURE_OPTION.length >= 2) {
      setSelectedMeasure1(MEASURE_OPTION[0]);
      setSelectedMeasure2(MEASURE_OPTION[1]);
      setLastReplaced("measure2");
    }
  }, [selectedMeasure1, selectedMeasure2]);

  const handleSelectTypeCampaign = (value) => {
    setTypeCampaign(value);
  };

  const handleToggleMeasure = (measure) => {
    const isSelected1 = selectedMeasure1?.code === measure.code;
    const isSelected2 = selectedMeasure2?.code === measure.code;
    const selectedCount =
      (selectedMeasure1 ? 1 : 0) + (selectedMeasure2 ? 1 : 0);

    if (isSelected1 || isSelected2) {
      if (selectedCount === 2) {
        if (isSelected1) {
          setSelectedMeasure1(null);
          setLastReplaced("measure2");
        } else if (isSelected2) {
          setSelectedMeasure2(null);
          setLastReplaced("measure1");
        }
      }
      return;
    }

    if (selectedMeasure1 && selectedMeasure2) {
      if (lastReplaced === "measure1") {
        setSelectedMeasure2(measure);
        setLastReplaced("measure2");
      } else {
        setSelectedMeasure1(measure);
        setLastReplaced("measure1");
      }
    } else if (selectedMeasure1 && !selectedMeasure2) {
      setSelectedMeasure2(measure);
      setLastReplaced("measure2");
    } else if (selectedMeasure2 && !selectedMeasure1) {
      setSelectedMeasure1(measure);
      setLastReplaced("measure1");
    } else {
      setSelectedMeasure1(measure);
      setLastReplaced("measure1");
    }
  };

  return {
    typeCampaign,
    selectedMeasure1,
    selectedMeasure2,
    handleSelectTypeCampaign,
    handleToggleMeasure,
  };
};

export { useAdsSummarySelection };
