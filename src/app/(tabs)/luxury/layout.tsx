import { CustomHeader } from "@/components/layout/CustomHeader";
import { CustomFooter } from "@/components/layout/CustomFooter";

export default function LuxuryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="app-container">
      <CustomHeader />
      <div className="component-container">{children}</div>
      <CustomFooter />
    </div>
  );
}

