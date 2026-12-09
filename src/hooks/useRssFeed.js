import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

// Reads the merged feed through the backend function, because a browser cannot fetch most RSS
// sources directly (no CORS headers on them).
//
// Pass { enabled: false } to hold the request back until the caller actually needs it, so a page
// that merely contains a feed block never fetches on load.
export default function useRssFeed(limit = 30, options = {}) {
  const enabled = options.enabled !== false;
  const [state, setState] = useState({ items: [], feeds: [], loading: true, error: null });

  const load = useCallback(async (loadOptions = {}) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const response = await base44.functions.invoke("rssFeed", { limit, fresh: loadOptions?.fresh === true });
      const data = response?.data ?? response;
      if (!data || data.error) throw new Error(data?.error || "The feed could not be loaded.");
      setState({ items: data.items || [], feeds: data.feeds || [], loading: false, error: null });
    } catch (error) {
      setState({ items: [], feeds: [], loading: false, error: error.message || "The feed could not be loaded." });
    }
  }, [limit]);

  useEffect(() => {
    if (enabled) load();
  }, [load, enabled]);

  return { ...state, reload: load };
}