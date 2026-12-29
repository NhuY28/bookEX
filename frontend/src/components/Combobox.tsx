import { t, useLocale } from "../locales";
import { useState, useRef, useEffect } from "react";
import { ChevronDown, Plus, X, Check, Loader2 } from "lucide-react";

interface Option {
  id: string;
  name: string;
}

interface ComboboxProps {
  options: Option[];
  /** Selected ids; single mode uses at most one. */
  value: string[];
  onChange: (ids: string[]) => void;
  /** Create a new option from the typed text and return its id. */
  onCreate: (name: string) => Promise<string | undefined>;
  multiple?: boolean;
  placeholder?: string;
}

export const Combobox: React.FC<ComboboxProps> = ({
  options,
  value,
  onChange,
  onCreate,
  multiple = false,
  placeholder = t("Combobox.searchOrAddNew"),
}) => {
  useLocale();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const trimmed = query.trim();
  const normalized = trimmed.toLowerCase();
  const filtered = options.filter((o) =>
    o.name.toLowerCase().includes(normalized),
  );
  const exactMatch = options.find((o) => o.name.toLowerCase() === normalized);
  const selectedOptions = options.filter((o) => value.includes(o.id));

  const select = (id: string) => {
    if (multiple) {
      onChange(
        value.includes(id) ? value.filter((v) => v !== id) : [...value, id],
      );
    } else {
      onChange([id]);
      setOpen(false);
    }
    setQuery("");
  };

  const handleCreate = async () => {
    if (!trimmed || isCreating) return;
    setIsCreating(true);
    try {
      const id = await onCreate(trimmed);
      if (id) select(id);
    } catch {
      // error toast handled in store
    } finally {
      setIsCreating(false);
    }
  };

  const handleEnter = () => {
    if (exactMatch) select(exactMatch.id);
    else if (trimmed) handleCreate();
    else if (filtered[0]) select(filtered[0].id);
  };

  return (
    <div ref={rootRef} className="relative">
      {multiple && selectedOptions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-1.5">
          {selectedOptions.map((o) => (
            <span
              key={o.id}
              className="text-[11px] pl-2.5 pr-1.5 py-1 rounded-xs bg-primary text-on-primary font-medium flex items-center gap-1"
            >
              {o.name}
              <button
                type="button"
                onClick={() => select(o.id)}
                className="hover:opacity-70 cursor-pointer"
                aria-label={t("Combobox.remove", { value0: o.name })}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="relative">
        <input
          type="text"
          value={open || multiple ? query : (selectedOptions[0]?.name ?? "")}
          placeholder={
            !multiple && selectedOptions[0] ? selectedOptions[0].name : placeholder
          }
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleEnter();
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          className="w-full pl-3 pr-8 py-2 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
        />
        <ChevronDown className="w-3.5 h-3.5 text-ink-mute absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>

      {open && (
        <div className="absolute z-20 mt-1 w-full max-h-48 overflow-y-auto bg-canvas border border-hairline rounded-sm shadow-lg py-1 text-xs">
          {!multiple && value.length > 0 && !trimmed && (
            <button
              type="button"
              onClick={() => {
                onChange([]);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-ink-mute hover:bg-canvas-soft cursor-pointer"
            >{t("Combobox.deselect")}</button>
          )}
          {filtered.map((o) => (
            <button
              type="button"
              key={o.id}
              onClick={() => select(o.id)}
              className="w-full text-left px-3 py-2 hover:bg-canvas-soft flex items-center justify-between cursor-pointer"
            >
              <span>{o.name}</span>
              {value.includes(o.id) && (
                <Check className="w-3.5 h-3.5 text-primary-deep" />
              )}
            </button>
          ))}
          {filtered.length === 0 && !trimmed && (
            <p className="px-3 py-2 text-ink-mute">{t("Combobox.noEntriesYetEnterANameToAddOne")}</p>
          )}
          {trimmed && !exactMatch && (
            <button
              type="button"
              onClick={handleCreate}
              disabled={isCreating}
              className="w-full text-left px-3 py-2 text-primary-deep font-medium hover:bg-canvas-soft flex items-center gap-1.5 border-t border-hairline-cool cursor-pointer disabled:opacity-50"
            >
              {isCreating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              <span>{t("Combobox.add")}{trimmed}"</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
