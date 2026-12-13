import { ReactNode } from "react";
import GovHeader from "./GovHeader";

interface PublicLayoutProps {
  children: ReactNode;
}

export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-white text-[#263749]">
      <GovHeader />
      <main className="flex-1 flex flex-col bg-white">
        {children}
      </main>
    </div>
  );
}
