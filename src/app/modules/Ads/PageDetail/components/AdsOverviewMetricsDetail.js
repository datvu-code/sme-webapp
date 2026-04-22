import React from "react";
import { useIntl } from "react-intl";
import { MeasureSelector } from "../../PageList/components/MeasureSelector";

const AdsOverviewMetricsDetail = ({
    measures,
    selectedMeasure1,
    selectedMeasure2,
    onToggleMeasure,
    slidesPerView,
}) => {
    const { formatMessage } = useIntl();

    return (
        <div className="d-flex gap-3 flex-column">
            <h5 className="card-title">
                {formatMessage({ defaultMessage: "Tổng quan" })}
            </h5>

            <div>
                <MeasureSelector
                    measures={measures}
                    selectedMeasure1={selectedMeasure1}
                    selectedMeasure2={selectedMeasure2}
                    onToggleMeasure={onToggleMeasure}
                    // slidesPerView={slidesPerView}
                />
            </div>
        </div>
    );
};

export { AdsOverviewMetricsDetail };
