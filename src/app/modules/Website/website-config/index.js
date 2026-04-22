import React from "react";
import { GeneralInfoCard } from "./components/GeneralInfoCard";
import { DomainCard } from "./components/DomainCard";
import { SeoCard } from "./components/SeoCard";

const WebsiteConfigPage = () => {
  return (
    <>
      <GeneralInfoCard />
      <DomainCard />
      <SeoCard />
    </>
  );
};

export default WebsiteConfigPage;
