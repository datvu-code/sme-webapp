import React from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Card, CardBody } from "../../../../../../_metronic/_partials/controls";
import style from "../../styles/MutationAdsRuleForm.module.css";

const MutationAdsRuleSkeleton = () => {
  return (
    <div className="d-flex flex-column">
      {/* Rule Info Section */}
      <Card className="mb-4">
        <CardBody>
          <div className={style.sectionHeader}>
            <div className={style.sectionTitle}>
              <Skeleton width={20} height={20} className="mr-2" />
              <Skeleton width={150} height={24} />
            </div>
          </div>

          <div className="row mt-3">
            <div className="col-6">
              <div className="form-group">
                <Skeleton width={100} height={20} style={{ marginBottom: 8 }} />
                <Skeleton height={38} />
              </div>
            </div>

            <div className="col-6">
              <div className="form-group">
                <Skeleton width={80} height={20} style={{ marginBottom: 8 }} />
                <div className="d-flex align-items-center">
                  <Skeleton width={50} height={24} circle />
                  <Skeleton width={80} height={20} className="ml-2" />
                </div>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Target Section */}
      <Card className="mb-4">
        <CardBody>
          <div className={style.sectionHeader}>
            <div className={style.sectionTitle}>
              <Skeleton width={20} height={20} className="mr-2" />
              <Skeleton width={150} height={24} />
            </div>
          </div>

          <div className="row mt-3">
            <div className="col-4">
              <div className="form-group mb-0">
                <Skeleton width={60} height={20} style={{ marginBottom: 8 }} />
                <Skeleton height={38} />
              </div>
            </div>

            <div className="col-4">
              <div className="form-group mb-0">
                <Skeleton width={140} height={20} style={{ marginBottom: 8 }} />
                <Skeleton height={38} />
              </div>
            </div>

            <div className="col-4 d-flex align-items-start">
              <div style={{ width: "195px" }}>
                <div className="form-group mb-0">
                  <Skeleton width={100} height={20} style={{ marginBottom: 8 }} />
                  <Skeleton height={38} />
                </div>
              </div>
              <div className="ml-2" style={{ marginTop: "2.925rem" }}>
                <Skeleton width={130} height={38} />
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Auto Budget Config Section */}
      <Card className="mb-4">
        <CardBody>
          <div className={style.sectionHeader}>
            <div className={style.sectionTitle}>
              <Skeleton width={20} height={20} className="mr-2" />
              <Skeleton width={280} height={24} />
            </div>
            <div className="d-flex align-items-center">
              <Skeleton width={70} height={20} className="mr-2" />
              <Skeleton width={50} height={24} circle />
            </div>
          </div>

          <div className="mt-2">
            <Skeleton count={2} height={20} />
          </div>
        </CardBody>
      </Card>

      {/* Conditional Adjustment Config Section */}
      <Card className="mb-4">
        <CardBody>
          <div className={style.sectionHeader}>
            <div className={style.sectionTitle}>
              <Skeleton width={20} height={20} className="mr-2" />
              <Skeleton width={250} height={24} />
            </div>
            <div className="d-flex align-items-center">
              <Skeleton width={70} height={20} className="mr-2" />
              <Skeleton width={50} height={24} circle />
            </div>
          </div>

          <div className="mt-2">
            <Skeleton count={1} height={20} />
          </div>
        </CardBody>
      </Card>

      {/* Action Buttons Section */}
      <Card style={{ position: "sticky", bottom: 0 }}>
        <CardBody>
          <div className="d-flex justify-content-end gap-2">
            <Skeleton width={100} height={38} />
            <Skeleton width={100} height={38} />
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export { MutationAdsRuleSkeleton };

