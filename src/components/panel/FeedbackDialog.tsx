"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";

export function FeedbackDialog({
  open,
  onClose,
  onSent,
}: {
  open: boolean;
  onClose: () => void;
  onSent: () => void;
}) {
  const [text, setText] = useState("");
  const areaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    areaRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim()) return;
    setText("");
    onSent();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#110C29]/50"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-judul"
        className="relative w-full max-w-md rounded-2xl bg-white p-6 text-[#18181A] shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="feedback-judul" className="text-lg font-semibold">
              Give feedback
            </h2>
            <p className="mt-1 text-sm text-[#6B6B7B]">
              Masukan Anda membantu kami meningkatkan layanan.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="inline-flex size-8 items-center justify-center rounded-lg hover:bg-[#F5F5F6]"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>

        <form onSubmit={submit} className="mt-4 space-y-3">
          <label className="block text-sm font-medium">
            Feedback
            <textarea
              ref={areaRef}
              value={text}
              onChange={(event) => setText(event.target.value)}
              required
              rows={4}
              placeholder="What could be improved?"
              className="mt-1.5 w-full rounded-xl border border-[#DEDEE3] p-3 text-sm font-normal outline-none focus:border-[#673DE6]"
            />
          </label>
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex h-9 items-center rounded-xl bg-[#673DE6] px-4 text-sm font-semibold text-white hover:bg-[#5B34CF]"
            >
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
