import Sidebar from "@/components/layout/Sidebar";

interface Props {
  children: React.ReactNode;
}

export default function DesktopLayout({
  children,
}: Props) {
  return (
    <div className="flex h-screen bg-neutral-50">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}