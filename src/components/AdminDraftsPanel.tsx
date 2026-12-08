"use client";

import { useState } from "react";
import { Check, ExternalLink, ShieldAlert, XCircle } from "lucide-react";
import type { PatchDraftData } from "@/types/aov";

interface AdminDraftsPanelProps {
  initialDrafts: PatchDraftData[];
  mode: "postgresql" | "preview";
}

export function AdminDraftsPanel({
  initialDrafts,
  mode,
}: AdminDraftsPanelProps) {
  const [drafts, setDrafts] = useState(initialDrafts);
  const [adminSecret, setAdminSecret] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleAction(id: string, action: "approve" | "reject") {
    setBusyId(id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/drafts/${id}/${action}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(adminSecret ? { "x-admin-secret": adminSecret } : {}),
        },
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error ?? "Có lỗi xảy ra khi xử lý draft.");
        return;
      }

      setDrafts((prev) =>
        prev.map((d) =>
          d.id === id
            ? { ...d, status: action === "approve" ? "approved" : "rejected" }
            : d
        )
      );
      setMessage(json.message ?? "Đã xử lý thành công.");
    } catch {
      setMessage("Không thể kết nối tới API.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-aov-border bg-aov-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-sm">
          <ShieldAlert
            className={`h-5 w-5 ${
              mode === "postgresql" ? "text-emerald-400" : "text-amber-400"
            }`}
          />
          <span>
            Trạng thái DB:{" "}
            <strong className="text-white">
              {mode === "postgresql"
                ? "PostgreSQL Connected (Sẵn sàng duyệt & ghi DB)"
                : "Local Preview Mode (Cần cấu hình DATABASE_URL để lưu thật)"}
            </strong>
          </span>
        </div>

        <input
          type="password"
          value={adminSecret}
          onChange={(e) => setAdminSecret(e.target.value)}
          placeholder="ADMIN_API_SECRET (nếu đã bật)"
          className="rounded-lg border border-aov-border bg-aov-surface px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-aov-gold focus:outline-none"
        />
      </div>

      {message && (
        <div className="rounded-xl border border-aov-cyan/40 bg-aov-cyan/10 px-4 py-3 text-sm text-aov-cyan">
          {message}
        </div>
      )}

      <div className="space-y-4">
        {drafts.map((draft) => (
          <div
            key={draft.id}
            className="rounded-2xl border border-aov-border bg-aov-card p-5 space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-aov-gold/15 px-2 py-0.5 text-xs font-bold text-aov-gold">
                    {draft.patchVersion}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-semibold uppercase ${
                      draft.status === "approved"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : draft.status === "rejected"
                        ? "bg-rose-500/15 text-rose-400"
                        : "bg-sky-500/15 text-sky-400"
                    }`}
                  >
                    {draft.status}
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-bold text-white">
                  {draft.sourceTitle}
                </h2>
                <a
                  href={draft.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs text-aov-cyan hover:underline"
                >
                  {draft.sourceUrl} <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              {draft.status === "pending" && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === draft.id}
                    onClick={() => handleAction(draft.id, "approve")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                  >
                    <Check className="h-4 w-4" /> Duyệt (1-Click)
                  </button>
                  <button
                    type="button"
                    disabled={busyId === draft.id}
                    onClick={() => handleAction(draft.id, "reject")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" /> Bỏ qua
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              {draft.changes.map((c, idx) => (
                <div
                  key={`${c.entitySlug}-${idx}`}
                  className="rounded-xl border border-aov-border/80 bg-aov-bg p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-white">{c.entityName}</span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-300">
                      {c.target}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 font-semibold uppercase ${
                        c.changeType === "buff"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : c.changeType === "nerf"
                          ? "bg-rose-500/15 text-rose-400"
                          : "bg-amber-500/15 text-amber-400"
                      }`}
                    >
                      {c.changeType}
                    </span>
                  </div>
                  <p className="mt-1.5 text-slate-300">{c.summary}</p>
                  <div className="mt-2 flex flex-wrap gap-2 font-mono">
                    <span className="rounded bg-rose-500/10 px-2 py-0.5 text-rose-300">
                      - {c.oldValue}
                    </span>
                    <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                      + {c.newValue}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
