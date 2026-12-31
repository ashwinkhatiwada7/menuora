import React from "react";
import { Dashboard } from "./_components/dashboard";
type DashboardLayoutProps = {
  children: React.ReactNode;
};
export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div>
      <Dashboard>{children}</Dashboard>
    </div>
  );
}
