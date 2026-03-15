"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import type { MoodMessage } from "@/lib/types/database";

const TABLE_NAME = "mood_messages";

interface InspirationCapsuleProps {
  initialQuote: string;
}

export function InspirationCapsule({ initialQuote }: InspirationCapsuleProps) {
  const [quote] = useState(initialQuote);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<MoodMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nicknameModalOpen, setNicknameModalOpen] = useState(false);
  const [nicknameInput, setNicknameInput] = useState("");
  const pendingContentRef = useRef("");
  const nicknameInputRef = useRef<HTMLInputElement>(null);

  const fetchMessages = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setError("请先在 .env.local 中配置 Supabase URL 和 KEY");
      setLoading(false);
      return;
    }
    try {
      const { data, error: fetchError } = await supabase
        .from(TABLE_NAME)
        .select("id, content, nickname, created_at")
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;
      setMessages(data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "加载留言失败");
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    const channel = supabase
      .channel("mood_messages_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: TABLE_NAME },
        () => {
          fetchMessages();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchMessages]);

  useEffect(() => {
    if (nicknameModalOpen) {
      setNicknameInput("");
      setTimeout(() => nicknameInputRef.current?.focus(), 100);
    }
  }, [nicknameModalOpen]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const content = input.trim();
    if (!content || submitting) return;
    pendingContentRef.current = content;
    setNicknameModalOpen(true);
  }

  async function confirmSubmitWithNickname() {
    const content = pendingContentRef.current;
    const nickname = nicknameInput.trim() || "匿名";
    if (!content) return;

    setSubmitting(true);
    setError(null);
    setNicknameModalOpen(false);
    const supabase = createClient();
    if (!supabase) {
      setError("请先在 .env.local 中配置 Supabase URL 和 KEY");
      setSubmitting(false);
      return;
    }
    try {
      const { error: insertError } = await supabase.from(TABLE_NAME).insert({
        content,
        nickname,
      });
      if (insertError) throw insertError;
      setInput("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "提交失败");
    } finally {
      setSubmitting(false);
    }
  }

  function closeNicknameModal() {
    setNicknameModalOpen(false);
    pendingContentRef.current = "";
  }

  return (
    <div className="space-y-8">
      {/* 昵称弹窗 */}
      {nicknameModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="nickname-modal-title"
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="nickname-modal-title"
              className="mb-3 text-lg font-semibold text-amber-900"
            >
              请输入你的昵称
            </h3>
            <input
              ref={nicknameInputRef}
              type="text"
              value={nicknameInput}
              onChange={(e) => setNicknameInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") confirmSubmitWithNickname();
                if (e.key === "Escape") closeNicknameModal();
              }}
              placeholder="昵称（选填，默认显示为「匿名」）"
              className="mb-4 w-full rounded-xl border border-amber-200 px-4 py-3 text-amber-900 placeholder-amber-400 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
              maxLength={20}
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeNicknameModal}
                className="flex-1 rounded-xl border border-amber-200 py-2.5 font-medium text-amber-700 transition hover:bg-amber-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={confirmSubmitWithNickname}
                className="flex-1 rounded-xl bg-amber-500 py-2.5 font-medium text-white transition hover:bg-amber-600"
              >
                确认提交
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="rounded-2xl bg-white/80 p-6 shadow-md backdrop-blur sm:p-8">
        <p className="text-center text-lg text-amber-900 sm:text-xl">
          「{quote}」
        </p>
      </section>

      <section className="rounded-2xl bg-white/80 p-6 shadow-md backdrop-blur sm:p-8">
        <h2 className="mb-4 text-lg font-semibold text-amber-900">
          写下此刻的心情
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="分享你的心情..."
            className="flex-1 rounded-xl border border-amber-200 bg-white px-4 py-3 text-amber-900 placeholder-amber-400 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
            maxLength={500}
            disabled={submitting}
          />
          <button
            type="submit"
            disabled={submitting || !input.trim()}
            className="rounded-xl bg-amber-500 px-6 py-3 font-medium text-white transition hover:bg-amber-600 disabled:opacity-50 disabled:hover:bg-amber-500"
          >
            {submitting ? "提交中..." : "提交"}
          </button>
        </form>
        {error && (
          <p className="mt-2 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
      </section>

      <section className="rounded-2xl bg-white/80 p-6 shadow-md backdrop-blur sm:p-8">
        <h2 className="mb-4 text-lg font-semibold text-amber-900">留言墙</h2>
        {loading ? (
          <p className="text-amber-700">加载中...</p>
        ) : messages.length === 0 ? (
          <p className="text-amber-600">暂无留言，写下第一条心情吧～</p>
        ) : (
          <ul className="space-y-3">
            {messages.map((msg) => (
              <li
                key={msg.id}
                className="rounded-xl border border-amber-100 bg-white/60 px-4 py-3 text-amber-900"
              >
                <p className="mb-1 text-sm font-medium text-amber-700">
                  {msg.nickname ?? "匿名"}
                </p>
                <p className="whitespace-pre-wrap">{msg.content}</p>
                <time
                  dateTime={msg.created_at}
                  className="mt-1 block text-xs text-amber-600"
                >
                  {new Date(msg.created_at).toLocaleString("zh-CN")}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
