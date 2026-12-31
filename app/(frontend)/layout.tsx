import React from "react";
type FrontendLayoutProps = {
  children: React.ReactNode;
};
export default function FrontendLayout({ children }: FrontendLayoutProps) {
  return <div>{children}</div>;
}
