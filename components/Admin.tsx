"use client";
import { useState, useEffect } from "react";
import { Entry, kinds, entry } from "@/lib/content";
type Inbox = {
  entries: Entry[];
  messages: { _id: string; data: Record<string, string>; createdAt: string }[];
  views: { path: string; count: number }[];
};
const blank = { ...entry("Blog", "", "", ""), published: false };
export default function Admin({ signed }: { signed: boolean }) {
  const [data, set] = useState<Inbox>(),
    [status, report] = useState(""),
    [item, edit] = useState<Entry>(blank),
    [query, search] = useState(""),
    [page, go] = useState(0),
    [preview, toggle] = useState(false),
    [secret, pass] = useState("");
  async function load() {
    const r = await fetch("/api/admin", { cache: "no-store" });
    const d = await r.json();
    if (r.ok) set(d);
    else report(d.message);
  }
  useEffect(() => {
    if (signed)
      void Promise.resolve()
        .then(load)
        .catch(() => report("Storage unavailable."));
  }, [signed]);
  async function action(action: string, value: unknown) {
    try {
      const r = await fetch("/api/admin", {
        method: "POST",
        body: JSON.stringify({ action, value }),
      });
      report((await r.json()).message);
      if (r.ok) {
        pass("");
        if (action === "logout") {
          set(undefined);
          edit(blank);
        } else {
          await load();
          if (action === "delete") edit(blank);
        }
      }
    } catch {
      report("Connection failed.");
    }
  }
  if (!data)
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          action("login", secret);
        }}
      >
        <label>
          Administrator secret
          <input
            type="password"
            autoComplete="current-password"
            required
            value={secret}
            onChange={(e) => pass(e.target.value)}
          />
        </label>
        <button className="btn primary">Sign in</button>
        <p role="status">{status}</p>
      </form>
    );
  const list = data.entries.filter((e) =>
    (e.kind + " " + e.title + " " + (e.published ? "published" : "draft"))
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="spread">
        <button
          onClick={() => {
            edit(blank);
            toggle(false);
          }}
        >
          + New entry
        </button>
        <button onClick={() => action("logout", null)}>Sign out</button>
      </div>
      <p role="status">{status}</p>
      <div className="split">
        <div className="stack">
          <input
            aria-label="Filter"
            placeholder="Filter by type, title or status"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              go(0);
            }}
          />
          {list.slice(page * 8, page * 8 + 8).map((e) => (
            <button
              key={e.id}
              onClick={() => {
                edit(e);
                toggle(false);
              }}
            >
              {e.kind} · {e.title} {!e.published && " (draft)"}
            </button>
          ))}
          <div className="spread">
            <button disabled={!page} onClick={() => go(page - 1)}>
              Previous
            </button>
            {page + 1}
            <button
              disabled={(page + 1) * 8 >= list.length}
              onClick={() => go(page + 1)}
            >
              Next
            </button>
          </div>
          <details>
            <summary>Page views</summary>
            {data.views.map((v) => (
              <p key={v.path}>
                {v.path} · {v.count}
              </p>
            ))}
          </details>
          <details>
            <summary>Inbox ({data.messages.length})</summary>
            {data.messages.map((m) => (
              <article key={m._id}>
                <p>{m.createdAt}</p>
                {Object.entries(m.data).map(([k, v]) => (
                  <div key={k}>
                    {k} · {v}
                  </div>
                ))}
                <button
                  onClick={() =>
                    confirm("Permanently delete this message?") &&
                    action("discard", m._id.slice(9))
                  }
                >
                  Delete message
                </button>
              </article>
            ))}
          </details>
        </div>
        <div className="stack">
          <button onClick={() => toggle(!preview)}>
            {preview ? "Return to editor" : "Preview"}
          </button>
          {item.image && <img src={item.image} alt={item.title} />}
          {preview ? (
            <article>
              <h2>{item.title}</h2>
              <p>{item.summary}</p>
              <p>{item.body}</p>
            </article>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                action("save", item);
              }}
            >
              <label>
                Type
                <select
                  value={item.kind}
                  onChange={(e) =>
                    edit({ ...item, kind: e.target.value as Entry["kind"] })
                  }
                >
                  {kinds.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              {(
                [
                  "id",
                  "title",
                  "category",
                  "summary",
                  "body",
                  "tags",
                  "repo",
                  "image",
                ] as const
              ).map((k) => (
                <label key={k}>
                  {k === "id"
                    ? "Unique slug (lowercase letters, numbers, hyphens)"
                    : k}
                  {k === "body" || k === "summary" ? (
                    <textarea
                      rows={k === "body" ? 8 : 3}
                      value={item[k]}
                      onChange={(e) => edit({ ...item, [k]: e.target.value })}
                    />
                  ) : (
                    <input
                      required={k === "id" || k === "title"}
                      value={item[k]}
                      onChange={(e) => edit({ ...item, [k]: e.target.value })}
                    />
                  )}
                </label>
              ))}
              <label>
                Upload image
                <input
                  type="file"
                  accept="image/webp,image/png,image/jpeg"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const res = await fetch("/api/media", {
                        method: "POST",
                        body: file,
                      });
                      const d = await res.json();
                      if (res.ok) edit({ ...item, image: d.image });
                      else report(d.message);
                    } catch {
                      report("Upload failed.");
                    }
                  }}
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={item.published}
                  onChange={(e) =>
                    edit({ ...item, published: e.target.checked })
                  }
                />{" "}
                Published
              </label>
              <button className="btn primary">Save</button>
              <button
                type="button"
                onClick={() =>
                  confirm("Remove this entry from the site?") &&
                  action("delete", item.id)
                }
              >
                Delete entry
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
