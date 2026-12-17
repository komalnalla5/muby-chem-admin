import { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, X } from "lucide-react";

export default function SearchableSelect({
  name,
  value,
  onChange,
  options = [],              // [{ value, label }]
  allLabel = "All",
  placeholder = "Search...",
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const wrapRef = useRef(null);
  const listRef = useRef(null);

  const selected = options.find((o) => String(o.value) === String(value));

  // "All" option is always first
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? options.filter((o) => o.label.toLowerCase().includes(q))
      : options;
    return [{ value: "", label: allLabel }, ...list];
  }, [options, query, allLabel]);

  // close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // reset highlighted item when list changes
  useEffect(() => setActive(0), [query, open]);

  // keep highlighted item visible while using arrow keys
  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const select = (val) => {
    // mimic a native event so your existing handleChange works unchanged
    onChange({ target: { name, value: String(val) } });
    setOpen(false);
    setQuery("");
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault(); // don't submit the filter form
      if (open && filtered[active]) select(filtered[active].value);
      else setOpen(true);
    } else if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <div className="relative">
        <input
          type="text"
          name={`${name}_search`}
          autoComplete="off"
          value={open ? query : selected?.label ?? ""}
          placeholder={open ? placeholder : allLabel}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className={`${className} pr-14 ${!open && !selected ? "placeholder-gray-900" : ""}`}
        />
        <div className="absolute inset-y-0 right-2 flex items-center gap-1 text-gray-400">
          {value && (
            <button
              type="button"
              onClick={() => select("")}
              className="hover:text-gray-600"
              aria-label="Clear"
            >
              <X size={14} />
            </button>
          )}
          <ChevronDown size={16} className="pointer-events-none" />
        </div>
      </div>

      {open && (
        <ul
          ref={listRef}
          className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-200 bg-white py-1 text-sm shadow-lg"
        >
          {filtered.length === 1 && query && (
            <li className="px-3 py-2 text-gray-400">No results found</li>
          )}
          {filtered.map((o, i) => (
            <li
              key={`${o.value}-${i}`}
              onMouseDown={(e) => {
                e.preventDefault(); // keep input focus
                select(o.value);
              }}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer px-3 py-2 ${
                i === active ? "bg-blue-50" : ""
              } ${String(o.value) === String(value) ? "font-semibold text-blue-600" : "text-gray-700"}`}
            >
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}