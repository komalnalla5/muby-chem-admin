import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { ICONS } from "./icons";

function IconPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const Selected = ICONS[value] || ICONS.check;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between rounded border border-gray-300 bg-white px-3 py-2 text-sm"
      >
        <span className="flex items-center gap-2">
          <Selected size={18} className="text-brand" />
          {value}
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute z-10 mt-1 w-72 rounded border bg-white shadow-lg">
          <div className="flex items-center justify-between border-b px-3 py-2">
            <span className="text-sm font-semibold text-gray-700">Select icon</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-gray-500 hover:text-red-600"
            >
              <X size={18} />
            </button>
          </div>
          <div className="grid max-h-56 grid-cols-5 gap-2 overflow-y-auto p-3">
            {Object.entries(ICONS).map(([name, Icon]) => (
              <button
                key={name}
                type="button"
                title={name}
                onClick={() => {
                  onChange(name);
                  setOpen(false);
                }}
                className={`flex items-center justify-center rounded p-2 hover:bg-gray-100 ${
                  name === value ? "bg-gray-100 ring-1 ring-brand" : ""
                }`}
              >
                <Icon size={22} className="text-brand" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default IconPicker;