import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

function CategorySelect({
  options,
  selected,
  onChange,
  placeholder = "Select or type a category",
}) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  // close the dropdown when clicking outside
  useEffect(() => {
    const close = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const has = (list, v) => list.some((x) => x.toLowerCase() === v.toLowerCase());

  const add = (value) => {
    const v = value.trim();
    if (!v) return;
    if (!has(selected, v)) {
      const match = options.find((o) => o.toLowerCase() === v.toLowerCase());
      onChange([...selected, match || v]);
    }
    setText("");
  };

  const remove = (v) => onChange(selected.filter((x) => x !== v));

  const q = text.trim().toLowerCase();
  const filtered = options.filter(
    (o) => !has(selected, o) && o.toLowerCase().includes(q)
  );
  const canCreate =
    q && !has(options, text.trim()) && !has(selected, text.trim());

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault(); // stops Enter from submitting the form
      add(text);
    } else if (e.key === "Backspace" && !text && selected.length) {
      remove(selected[selected.length - 1]);
    }
  };

  return (
    <div ref={boxRef} className="relative">
      <div
        className="flex min-h-[38px] flex-wrap items-center gap-1 rounded border border-gray-300 bg-white px-2 py-1 focus-within:border-brand"
        onClick={() => setOpen(true)}
      >
        {selected.map((c) => (
          <span
            key={c}
            className="flex items-center gap-1 rounded bg-brand-light px-2 py-0.5 text-xs text-brand"
          >
            {c}
            <button type="button" onClick={() => remove(c)} title="Remove">
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={selected.length ? "" : placeholder}
          className="min-w-[120px] flex-1 border-0 bg-transparent py-1 text-sm outline-none"
        />
      </div>

      {open && (filtered.length > 0 || canCreate) && (
        <ul className="absolute z-20 mt-1 max-h-48 w-full overflow-auto rounded border border-gray-200 bg-white text-sm shadow">
          {filtered.map((o) => (
            <li
              key={o}
              onClick={() => add(o)}
              className="cursor-pointer px-3 py-2 hover:bg-brand-light"
            >
              {o}
            </li>
          ))}
          {canCreate && (
            <li
              onClick={() => add(text)}
              className="cursor-pointer border-t border-gray-100 px-3 py-2 font-medium text-brand hover:bg-brand-light"
            >
              + Add "{text.trim()}"
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

export default CategorySelect;