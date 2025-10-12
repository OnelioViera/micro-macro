"use client";

import React, { useState, useEffect } from "react";
import MicroMacroManager from "./MicroMacroManager";
import OverallJobDashboard from "./OverallJobDashboard";

const DashboardWrapper = () => {
  const [currentView, setCurrentView] = useState<"management" | "overall">(
    "management"
  );

  useEffect(() => {
    const handleShowOverallDashboard = () => {
      setCurrentView("overall");
    };

    const handleShowManagementDashboard = () => {
      setCurrentView("management");
    };

    // Listen for custom events to switch between dashboards
    window.addEventListener("showOverallDashboard", handleShowOverallDashboard);
    window.addEventListener(
      "showManagementDashboard",
      handleShowManagementDashboard
    );

    return () => {
      window.removeEventListener(
        "showOverallDashboard",
        handleShowOverallDashboard
      );
      window.removeEventListener(
        "showManagementDashboard",
        handleShowManagementDashboard
      );
    };
  }, []);

  const handleBackToManagement = () => {
    setCurrentView("management");
  };

  if (currentView === "overall") {
    return <OverallJobDashboard onBackToManagement={handleBackToManagement} />;
  }

  return <MicroMacroManager />;
};

export default DashboardWrapper;
