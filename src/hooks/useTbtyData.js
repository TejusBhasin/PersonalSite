import { useCallback, useEffect, useRef, useState } from "react";
import { tbtyFetch } from "@/lib/tbty/instances";

// One loader for every /tbty view: it fetches an Invidious path through the rotating
// instance pool and exposes loading / error / which instance answered.
export default function useTbtyData(path, params = {}, options = {}) {
  const enabled = options.enabled !== false;
  const [state, setState] = useState({ data: null, loading: Boolean(path && enabled), error: "", instance: "" });
  const [nonce, setNonce] = useState(0);
  const key = path ? `${path}|${JSON.stringify(params)}` : "";
  const paramsRef = useRef(params);
  paramsRef.current = params;

  useEffect(() => {
    if (!path || !enabled) {
      setState({ data: null, loading: false, error: "", instance: "" });
      return undefined;
    }
    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true, error: "" }));
    tbtyFetch(path, paramsRef.current)
      .then((res) => {
        if (!cancelled) setState({ data: res.data, loading: false, error: "", instance: res.instance });
      })
      .catch((err) => {
        if (!cancelled) {
          setState({ data: null, loading: false, error: err?.message || "Could not load this.", instance: "" });
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  return { ...state, reload };
}