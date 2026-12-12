import { ReactNode, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar, { officerNavItems } from "./Sidebar";
import { Menu } from "lucide-react";

interface GovLayoutProps {
  children: ReactNode;
}

export default function GovLayout({ children }: GovLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  const currentTitle = (() => {
    if (location.pathname.startsWith("/admin/complaints/")) {
      return "Complaints / Record";
    }
    const found = officerNavItems.find((item) => location.pathname === item.to);
    return found ? found.label : "Officer workspace";
  })();

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    if (q) {
      navigate(`/admin/complaints?query=${encodeURIComponent(q)}`);
    } else {
      navigate("/admin/complaints");
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F9FBFD] text-[#263749]">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col bg-[#F9FBFD]">
        {/* Top bar */}
        <header className="bg-white border-b border-[#DCE3EB] min-h-[68px] px-4 md:px-9 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Toggle menu"
              className="md:hidden p-1.5 rounded border border-[#DCE3EB] text-[#263749] hover:bg-[#F3F7FC]"
            >
              <Menu size={20} />
            </button>
            <span className="font-semibold text-[#172B44] text-[15px] truncate">
              {currentTitle}
            </span>
          </div>

          <form onSubmit={handleQuickSearch} className="w-[min(320px,52%)]">
            <input
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search complaints"
              aria-label="Search complaints"
              className="w-full bg-white border border-[#9EB1C1] rounded px-3 py-1.5 text-[15px] text-[#263749] placeholder-[#526477]/70"
            />
          </form>
        </header>

        {/* Main workspace */}
        <main className="flex-1 w-full max-w-[1500px] mx-auto px-4 md:px-9 py-6 md:py-7 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
