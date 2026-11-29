import { useState, type KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";

interface Props {
  value: string[];
  onChange: (next: string[]) => void;
  suggestions: string[];
  placeholder: string;
  testId: string;
  chipTone?: "violet" | "indigo";
}

export function TagInput({ value, onChange, suggestions, placeholder, testId, chipTone = "violet" }: Props) {
  const [text, setText] = useState("");
  const lower = value.map((v) => v.toLowerCase());

  const add = (raw: string) => {
    const tag = raw.trim().replace(/,$/, "");
    if (!tag || lower.includes(tag.toLowerCase())) return setText("");
    onChange([...value, tag]);
    setText("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(text);
    } else if (e.key === "Backspace" && !text && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  const open = suggestions
    .filter((s) => !lower.includes(s.toLowerCase()))
    .filter((s) => !text || s.toLowerCase().includes(text.toLowerCase()))
    .slice(0, 8);

  const chip =
    chipTone === "violet"
      ? "border-violet-500/40 bg-violet-500/15 text-violet-100"
      : "border-indigo-400/40 bg-indigo-500/15 text-indigo-100";

  return (
    <div className="space-y-2.5" data-testid={testId}>
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg border border-input bg-[#0F1626] px-2 py-1.5 transition-[border-color,box-shadow] duration-200 focus-within:border-violet-500 focus-within:ring-3 focus-within:ring-violet-500/25">
        {value.map((tag) => (
          <span key={tag} className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-sm ${chip}`} data-testid={`${testId}-chip`}>
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              data-testid={`${testId}-remove-${tag.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              onClick={() => onChange(value.filter((v) => v !== tag))}
              className="rounded p-0.5 text-current/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => text && add(text)}
          placeholder={value.length ? "Add more…" : placeholder}
          data-testid={`${testId}-input`}
          className="h-7 min-w-[8rem] flex-1 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
      </div>
      {open.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {open.map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => add(s)}
              data-testid={`${testId}-suggestion-${s.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              className="inline-flex items-center gap-1 rounded-full border border-dashed border-slate-600 px-2.5 py-0.5 text-xs text-slate-300 transition-[color,border-color,background-color] duration-200 hover:border-violet-400 hover:bg-violet-500/10 hover:text-violet-100"
            >
              <Plus className="size-3" />
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
