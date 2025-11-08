import { TabsNavigation } from "@/components/layout/TabsNavigation";

export default function TabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <TabsNavigation />
    </>
  );
}

