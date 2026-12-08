import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { tbtyFetch } from "@/lib/tbty/instances";
import { fmtCount, listFrom } from "@/lib/tbty/format";

const SORTS = [
  { id: "top", label: "Top comments" },
  { id: "new", label: "Newest first" },
];

function CommentRow({ comment, onOpenChannel, children }) {
  return (
    <div className="flex gap-2.5 py-3">
      <img
        src={comment.authorThumbnails?.[0]?.url || ""}
        alt=""
        loading="lazy"
        className="h-8 w-8 shrink-0 rounded-full bg-[var(--tb-surface-2)] object-cover"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <button
            type="button"
            onClick={() => comment.authorId && onOpenChannel(comment.authorId)}
            className="text-[12.5px] font-semibold text-[var(--tb-text)] hover:text-[var(--tb-accent)]"
          >
            {comment.author}
          </button>
          <span className="text-[11px] text-[var(--tb-dim)]">{comment.publishedText}</span>
        </div>
        <p className="mt-1 whitespace-pre-line text-[13px] leading-relaxed text-[var(--tb-muted)]">
          {comment.content}
        </p>
        <div className="mt-1.5 flex items-center gap-3 text-[11px] text-[var(--tb-dim)]">
          {Number(comment.likeCount) > 0 && <span>{fmtCount(comment.likeCount)} likes</span>}
        </div>
        {children}
      </div>
    </div>
  );
}

export default function TbtyComments({ videoId, onOpenChannel }) {
  const [sort, setSort] = useState("top");
  const [comments, setComments] = useState([]);
  const [count, setCount] = useState(0);
  const [continuation, setContinuation] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [replies, setReplies] = useState({});

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setComments([]);
    setContinuation("");
    setReplies({});
    tbtyFetch(`/api/v1/comments/${videoId}`, { sort_by: sort })
      .then((res) => {
        if (cancelled) return;
        setComments(listFrom(res.data));
        setContinuation(res.data?.continuation || "");
        setCount(Number(res.data?.commentCount) || 0);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || "Comments are unavailable on this instance.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [videoId, sort]);

  const loadMore = async () => {
    if (!continuation || busy) return;
    setBusy(true);
    try {
      const res = await tbtyFetch(`/api/v1/comments/${videoId}`, { continuation, sort_by: sort });
      setComments((prev) => [...prev, ...listFrom(res.data)]);
      setContinuation(res.data?.continuation || "");
    } catch {
      setContinuation("");
    } finally {
      setBusy(false);
    }
  };

  const loadReplies = async (key, token) => {
    setReplies((prev) => ({ ...prev, [key]: { loading: true, items: [], continuation: "" } }));
    try {
      const res = await tbtyFetch(`/api/v1/comments/${videoId}`, { continuation: token });
      setReplies((prev) => ({
        ...prev,
        [key]: { loading: false, items: listFrom(res.data), continuation: res.data?.continuation || "" },
      }));
    } catch {
      setReplies((prev) => ({ ...prev, [key]: { loading: false, items: [], continuation: "" } }));
    }
  };

  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-[15px] font-semibold">
          {count ? `${fmtCount(count)} comments` : "Comments"}
        </h2>
        <div className="flex gap-1">
          {SORTS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setSort(option.id)}
              className={`tb-chip !h-7 !text-[11.5px] ${sort === option.id ? "on" : ""}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="mt-4 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-lg bg-[var(--tb-surface)]" />
          ))}
        </div>
      )}

      {!loading && error && <p className="mt-4 text-[12.5px] text-[var(--tb-dim)]">{error}</p>}
      {!loading && !error && comments.length === 0 && (
        <p className="mt-4 text-[12.5px] text-[var(--tb-dim)]">No comments on this video.</p>
      )}

      <div className="mt-2 divide-y divide-[var(--tb-line)]">
        {comments.map((comment, index) => {
          const key = `${index}-${comment.authorId || ""}-${comment.published || index}`;
          const reply = replies[key];
          const replyCount = Number(comment.replies?.replyCount) || 0;
          return (
            <CommentRow key={key} comment={comment} onOpenChannel={onOpenChannel}>
              {replyCount > 0 && !reply && (
                <button
                  type="button"
                  onClick={() => loadReplies(key, comment.replies?.continuation)}
                  className="mt-1.5 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[var(--tb-accent)]"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                  {replyCount} {replyCount === 1 ? "reply" : "replies"}
                </button>
              )}
              {reply?.loading && <p className="mt-1.5 text-[11px] text-[var(--tb-dim)]">Loading replies…</p>}
              {reply?.items?.length > 0 && (
                <div className="mt-1 border-l border-[var(--tb-line)] pl-3">
                  {reply.items.map((item, i) => (
                    <CommentRow key={`${key}-r${i}`} comment={item} onOpenChannel={onOpenChannel} />
                  ))}
                  {reply.continuation && (
                    <button
                      type="button"
                      onClick={() => loadReplies(key, reply.continuation)}
                      className="pb-2 text-[11.5px] font-semibold text-[var(--tb-accent)]"
                    >
                      Show more replies
                    </button>
                  )}
                </div>
              )}
            </CommentRow>
          );
        })}
      </div>

      {continuation && !loading && (
        <button type="button" onClick={loadMore} disabled={busy} className="tb-btn mt-3 !h-8 !text-[11.5px]">
          {busy ? "Loading…" : "Load more comments"}
        </button>
      )}
    </section>
  );
}