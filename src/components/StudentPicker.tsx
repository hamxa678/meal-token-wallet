import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { initials, must } from "@/lib/platform";

export interface Friend {
  id: string;
  full_name: string;
  student_code: string;
  university: string;
}

/** Find another student by name or university ID. */
export function StudentPicker({ onPick, exclude = [], placeholder = "Search by name or student ID…" }: {
  onPick: (friend: Friend) => void;
  exclude?: string[];
  placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim();
  const { data = [], isFetching, error } = useQuery({
    queryKey: ["search-students", q],
    enabled: q.length >= 2,
    queryFn: async () => (await must(supabase.rpc("search_students", { p_query: q }))) ?? [],
  });
  const results = data.filter((s) => !exclude.includes(s.id));

  return (
    <div className="rounded-xl border border-border bg-background p-2">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label={placeholder}
        placeholder={placeholder}
        className="w-full rounded-lg bg-secondary px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
      <div className="mt-2 max-h-40 space-y-0.5 overflow-y-auto">
        {results.map((friend) => (
          <button
            key={friend.id}
            type="button"
            onClick={() => { setQuery(""); onPick(friend); }}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-secondary active:scale-[0.98] transition-all"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
              {initials(friend.full_name)}
            </span>
            <span className="flex-1">{friend.full_name}</span>
            <span className="text-xs text-muted-foreground">{friend.student_code}</span>
          </button>
        ))}
        {results.length === 0 && (
          <p className="py-3 text-center text-xs text-muted-foreground">
            {error ? "Search failed, try again" : q.length < 2 ? "Type at least 2 characters" : isFetching ? "Searching…" : "No students found"}
          </p>
        )}
      </div>
    </div>
  );
}
