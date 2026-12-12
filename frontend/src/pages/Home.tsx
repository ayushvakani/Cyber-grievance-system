import { Link } from "react-router-dom";
import {
  ArrowRight,
  Search,
  CalendarDays,
  FileText,
  CreditCard,
  Image as ImageIcon,
  Contact,
} from "lucide-react";

const checklistItems = [
  { icon: CalendarDays, text: "Date and location of the incident" },
  { icon: FileText, text: "A description of what happened" },
  { icon: CreditCard, text: "Transaction references, if money was involved" },
  { icon: ImageIcon, text: "Screenshots or other supporting images" },
  { icon: Contact, text: "Your name and contact number" },
];

const steps = [
  {
    title: "Submit your complaint",
    desc: "Describe the incident and add any evidence.",
  },
  {
    title: "Keep your reference number",
    desc: "Copy it from your acknowledgement.",
  },
  {
    title: "Track the review",
    desc: "Enter your tracking ID to view the latest update.",
  },
  {
    title: "Read the officer’s response",
    desc: "Updates appear on your complaint record.",
  },
];

export default function Home() {
  return (
    <div className="bg-white text-[#20374A]">
      {/* Pale-blue illustrated banner */}
      <section className="bg-[#EDF4F7] border-b border-[#D8E4E9]">
        <div className="cpg-wrap grid grid-cols-1 md:grid-cols-[1.08fr_1fr] items-center gap-4 md:gap-[4%] py-7 md:py-[46px]">
          <div>
            <h1 className="font-serif font-normal text-[clamp(40px,4.6vw,66px)] leading-[1.08] tracking-[-0.045em] text-[#172B44] mb-5">
              Report a cybercrime
            </h1>
            <p className="text-[17px] md:text-[19px] leading-[1.48] text-[#36495D] max-w-[470px] mb-6 md:mb-7">
              Tell us what happened, attach supporting evidence and use your reference number to follow the progress of your complaint.
            </p>
            <div className="flex flex-wrap items-center gap-[9px]">
              <Link to="/submit" className="cpg-btn no-underline">
                <span>File a complaint</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/status" className="cpg-outline no-underline">
                <Search size={18} aria-hidden="true" />
                <span>Track complaint</span>
              </Link>
            </div>
          </div>

          <div className="w-full max-w-[360px] md:max-w-none mx-auto mt-3 md:mt-0">
            <svg
              className="w-full h-auto block"
              viewBox="0 0 570 330"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id="cpg-windows"
                  width="23"
                  height="36"
                  patternUnits="userSpaceOnUse"
                  y="212"
                >
                  <path d="M5 29V10a6 6 0 0 1 12 0v19" fill="#7293a8" />
                  <path d="M7 29V11a4 4 0 0 1 8 0v18" fill="#365979" />
                  <path d="M11 9v20M7 15h8" stroke="#b6c8cc" />
                </pattern>
                <g id="cpg-tree">
                  <path
                    d="M0 0C-32 3-39-19-26-32C-30-54-9-63 2-55C18-68 36-47 30-32C49-14 30 5 0 0"
                    fill="#7aafa5"
                  />
                  <path
                    d="M1-47V20M-17-32L1-15L21-34M1-6L22-20"
                    stroke="#275b5f"
                    fill="none"
                    strokeWidth="2"
                  />
                </g>
                <g id="cpg-wing">
                  <path fill="#bdcfd4" d="M54 201H243V276H54z" />
                  <path fill="#faf7ed" d="M54 211H245V248H54z" />
                  <path fill="url(#cpg-windows)" d="M54 212H242V244H54z" />
                  <path
                    d="M49 208H245M49 249H245M54 273H245"
                    stroke="#446681"
                    strokeWidth="4"
                  />
                  <path
                    d="M60 201v-10h157v10"
                    fill="#d4dfe0"
                    stroke="#648099"
                  />
                  <path
                    d="M84 203V171h40v32"
                    fill="#fff9ec"
                    stroke="#456483"
                  />
                  <path
                    d="M80 172h48M84 193h40"
                    stroke="#315675"
                    strokeWidth="4"
                  />
                  <path
                    d="M87 169q0-16 17-21 17 5 17 21M104 149v-12"
                    stroke="#355c77"
                    fill="#83a1b2"
                  />
                  <path
                    d="M93 190v-13m10 13v-13m11 13v-13"
                    stroke="#456483"
                    strokeWidth="5"
                  />
                </g>
              </defs>
              <circle cx="357" cy="147" r="104" fill="#f5c483" />
              <path
                d="M14 178H176M357 106h185M41 136h139M409 156h135"
                stroke="#fff"
                strokeWidth="3"
              />
              <path
                d="M109 87q9-4 17 5 4-12 16-12M151 108q7-3 12 3 3-8 12-9M416 60q9-2 15 6 6-10 17-8"
                stroke="#48697c"
                strokeWidth="2"
                fill="none"
              />
              <use href="#cpg-wing" />
              <use href="#cpg-wing" transform="translate(570) scale(-1 1)" />
              <path d="M285 100V22" stroke="#274c67" strokeWidth="2" />
              <path d="M286 23q14-7 35 1v21q-16-7-35-1" fill="#fff" />
              <path d="M286 23q14-7 35 1v7q-16-7-35-1" fill="#dd823c" />
              <path d="M286 37q14-7 35 1v7q-16-7-35-1" fill="#21806c" />
              <circle cx="303" cy="31" r="2.4" fill="#25486d" />
              <path
                d="M229 150v-16q4-42 56-54 52 12 56 54v16"
                fill="#88a9b8"
                stroke="#345774"
                strokeWidth="2"
              />
              <path
                d="M285 81q-42 27-33 68m33-68q-16 27-11 68m11-68q16 27 11 68m-11-68q42 27 33 68"
                stroke="#dbe5de"
                strokeWidth="2"
                fill="none"
              />
              <path
                d="M275 81v-8h20v8M226 143h118v42H226z"
                fill="#fff8ec"
                stroke="#345774"
                strokeWidth="2"
              />
              <path d="M235 154h100v20H235z" fill="#365979" />
              <path
                d="M236 164h100"
                stroke="#fff8ec"
                strokeDasharray="6 10"
                strokeWidth="20"
              />
              <path
                d="M210 181H360V276H210Z"
                fill="#fff9ed"
                stroke="#345774"
                strokeWidth="2"
              />
              <path d="M217 199h136v66H217z" fill="#335574" />
              <path
                d="M219 230h137"
                stroke="#f9f6e9"
                strokeDasharray="9 11"
                strokeWidth="67"
              />
              <path
                d="M200 183h170m-165 13h160m-155 69h150m-151 8h152"
                stroke="#446581"
                strokeWidth="5"
              />
              <path d="M235 278h100l16 21H219z" fill="#fff9ed" />
              <path
                d="M231 282h108m-113 6h118m-122 6h126"
                stroke="#58738c"
                strokeWidth="2"
              />
              <use href="#cpg-tree" transform="translate(52 260) scale(1.2)" />
              <use href="#cpg-tree" transform="translate(515 259) scale(1.4)" />
              <use href="#cpg-tree" x="459" y="264" />
              <use href="#cpg-tree" x="122" y="266" />
              <path
                d="M14 286Q65 268 197 280L226 298H14M556 286Q505 268 373 280L344 298H556"
                fill="#4d897e"
              />
              <path
                d="M5 299H565M58 307H512"
                stroke="#345774"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* Before you begin & How it works */}
      <section className="bg-white">
        <div className="cpg-wrap border-t border-[#D7E2EA] py-9 md:py-12 grid grid-cols-1 md:grid-cols-[1.15fr_1fr] gap-6 md:gap-[7%]">
          <div className="bg-white">
            <h2 className="text-[24px] font-semibold text-[#172B44] mb-4">
              Before you begin
            </h2>
            <div>
              {checklistItems.map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="flex items-center gap-3 py-[11px] border-b border-[#DCE3EB] text-[16px] text-[#294459]"
                >
                  <span className="inline-flex items-center justify-center p-1.5 bg-[#EDF5F5] rounded-[4px] text-[#226966] flex-shrink-0">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#F4F8FC] border border-[#D7E4EE] rounded p-5 md:px-[26px] md:py-[23px] self-start">
            <h2 className="text-[24px] font-semibold text-[#172B44] mb-3">
              How it works
            </h2>
            <ol className="list-none p-0 m-0">
              {steps.map((step, idx) => (
                <li
                  key={step.title}
                  className={`relative pl-[39px] font-semibold text-[#203D55] text-[16px] ${
                    idx === steps.length - 1 ? "pt-2 pb-0" : "pt-2 pb-[13px]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-[9px] w-6 h-6 rounded-full bg-white border border-[#B6CBDC] text-[#194E7D] text-[14px] font-semibold flex items-center justify-center leading-none"
                  >
                    {idx + 1}
                  </span>
                  <div>{step.title}</div>
                  <small className="block font-normal text-[#485E70] text-[14px] mt-1">
                    {step.desc}
                  </small>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
