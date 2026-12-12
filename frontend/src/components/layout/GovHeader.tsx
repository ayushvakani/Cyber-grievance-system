import { NavLink, Link } from "react-router-dom";
import BrandMark from "../ui/BrandMark";

const publicLinks = [
  { to: "/", label: "Home", end: true },
  { to: "/submit", label: "File a complaint", end: false },
  { to: "/status", label: "Track complaint", end: false },
  { to: "/admin/login", label: "Officer login", end: false },
];

export default function GovHeader() {
  return (
    <header className="bg-white border-b border-[#DCE3EB]">
      <div className="cpg-header-wrap min-h-[72px] py-3 md:py-0 flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-[#17365D] no-underline font-semibold text-[18px] md:text-[19px] tracking-[-0.018em] leading-tight hover:text-[#17365D]"
          >
            <BrandMark />
            <span>Cyber Public Grievance System</span>
          </Link>

          <nav
            aria-label="Public navigation"
            className="flex items-center justify-between md:justify-end gap-3 md:gap-[23px] text-[14px] md:text-[16px] font-medium w-full md:w-auto"
          >
            {publicLinks.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `py-2 md:py-1.5 no-underline border-b-[3px] transition-colors whitespace-nowrap ${
                    isActive
                      ? "border-[#C77818] text-[#124578] font-semibold"
                      : "border-transparent text-[#263749] hover:text-[#205493]"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
        </nav>
      </div>
    </header>
  );
}
