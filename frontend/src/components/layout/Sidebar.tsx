import { useEffect, useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import BrandMark from "../ui/BrandMark";
import caseFileIllustration from "../../assets/sidebar-case-file.png";
import {
  LayoutDashboard,
  Files,
  Network,
  Bell,
  Workflow,
  BarChart3,
  Settings,
  LogOut,
  Home,
  X,
} from "lucide-react";

export const officerNavItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/complaints", label: "Complaints", icon: Files },
  { to: "/admin/network", label: "Fraud network", icon: Network },
  { to: "/admin/alerts", label: "Alerts", icon: Bell },
  { to: "/admin/pipeline", label: "AI pipeline", icon: Workflow },
  { to: "/admin/officer-report", label: "Officer report", icon: BarChart3 },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const [anomalyCount, setAnomalyCount] = useState(0);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    api.getAnomaliesCount().then(setAnomalyCount).catch(() => {});
  }, []);

  useEffect(() => {
    if (mobileOpen && onClose) {
      onClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const sidebarContent = (
    <aside className="w-[240px] bg-[#F8FAFC] border-r border-[#DCE3EB] flex flex-col h-full py-[18px] flex-shrink-0">
      {/* Brand */}
      <div className="px-5 mb-6 flex items-center justify-between">
        <NavLink
          to="/admin/dashboard"
          className="inline-flex items-center gap-2.5 text-[#17365D] no-underline font-semibold text-[18px] tracking-[-0.018em]"
        >
          <BrandMark />
          <span>Grievance portal</span>
        </NavLink>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="md:hidden p-1 text-[#526477] hover:text-[#172B44]"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Nav links + centered case-file illustration */}
      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
        <nav aria-label="Officer navigation" className="flex-none">
          {officerNavItems.map(({ to, label, icon: Icon }) => {
            const isComplaintsSection =
              to === "/admin/complaints" && location.pathname.startsWith("/admin/complaints");
            return (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-5 py-[11px] text-[15px] no-underline border-l-[3px] transition-colors ${
                    isActive || isComplaintsSection
                      ? "bg-[#EAF2FC] border-[#205493] text-[#123E69] font-semibold"
                      : "border-transparent text-[#3A5268] font-medium hover:bg-[#EAF2FC]/60 hover:text-[#123E69]"
                  }`
                }
              >
                <Icon size={18} className="flex-shrink-0" />
                <span className="flex-1">{label}</span>
                {label === "Alerts" && anomalyCount > 0 && (
                  <span className="bg-[#FCE9E6] text-[#9A312B] text-xs font-semibold px-1.5 py-0.5 rounded-[4px] tabular-nums">
                    {anomalyCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-illustration flex-1 items-center justify-center px-4 py-3">
          <img
            src={caseFileIllustration}
            alt=""
            aria-hidden="true"
            className="w-[140px] h-auto max-h-full object-contain select-none pointer-events-none"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto px-5 pt-4 border-t border-[#DCE3EB] space-y-2.5 text-sm flex-shrink-0">
        <p className="text-xs text-[#526477] m-0">Officer workspace</p>
        <NavLink
          to="/"
          className="flex items-center gap-2 text-[#3A5268] no-underline hover:text-[#205493] py-1"
        >
          <Home size={16} />
          <span>Public portal</span>
        </NavLink>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 text-[#3A5268] hover:text-[#9A312B] py-1 text-left"
        >
          <LogOut size={16} />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop fixed/sticky sidebar */}
      <div className="hidden md:block w-[240px] flex-shrink-0">
        <div className="fixed inset-y-0 left-0 w-[240px] z-30">
          {sidebarContent}
        </div>
      </div>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#102A46]/35"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
