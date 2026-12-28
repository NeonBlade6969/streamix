"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Copy,
  Send,
  Crown,
  Lock,
  Unlock,
  Timer,
  RefreshCw,
  PanelRightClose,
} from "lucide-react";
import { PartyChatMessage, PartyMember } from "@/hooks/useWatchParty";
import { PartyReactionType, ReactionSvg } from "@/components/ui/BrandIcons";
import { cn, formatTimestamp } from "@/lib/utils";
import { useStreamixStore, useUiStore } from "@/store/useStreamixStore";

interface WatchPartySidebarProps {
  roomCode: string;
  status: "idle" | "connecting" | "connected" | "error";
  isHost: boolean;
  canControl: boolean;
  hostOnlyControl: boolean;
  isAutoSyncProvider: boolean;
  members: PartyMember[];
  messages: PartyChatMessage[];
  sharedClockSeconds: number;
  currentTimeSeconds: number;
  onSendChat: (text: string) => void;
  onSendReaction: (reaction: PartyReactionType) => void;
  onToggleHostOnly: () => void;
  onTriggerReadyCheck: () => void;
  onSyncTimestamp: (seconds: number) => void;
  onClose: () => void;
}

const REACTIONS: { type: PartyReactionType; label: string }[] = [
  { type: "flame", label: "Hype" },
  { type: "heart", label: "Love" },
  { type: "clap", label: "Applause" },
  { type: "shock", label: "Shocked" },
  { type: "laugh", label: "Laugh" },
];

export function WatchPartySidebar({
  roomCode,
  status,
  isHost,
  canControl,
  hostOnlyControl,
  isAutoSyncProvider,
  members,
  messages,
  sharedClockSeconds,
  currentTimeSeconds,
  onSendChat,
  onSendReaction,
  onToggleHostOnly,
  onTriggerReadyCheck,
  onSyncTimestamp,
  onClose,
}: WatchPartySidebarProps) {
  const { preferences, updatePreferences } = useStreamixStore();
  const { pushToast } = useUiStore();
  const [chatText, setChatText] = useState("");
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(preferences.displayName);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      pushToast({
        title: "Invite Link Copied",
        description: `Share room ${roomCode} with friends.`,
        variant: "success",
      });
    } catch {
      pushToast({
        title: "Copy Failed",
        description: "Copy the URL from your browser address bar.",
        variant: "warning",
      });
    }
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    onSendChat(chatText);
    setChatText("");
  };

  const saveDisplayName = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim()) {
      updatePreferences({ displayName: nameInput.trim().slice(0, 24) });
    }
    setEditingName(false);
  };

  return (
    <motion.aside
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="glass-panel flex h-[540px] w-full flex-col overflow-hidden rounded-2xl lg:h-[calc(100vh-140px)] lg:w-88 shrink-0"
    >
      <div className="border-b border-white/[0.08] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                status === "connected"
                  ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                  : status === "connecting"
                    ? "bg-amber-400 animate-pulse"
                    : "bg-rose-400"
              )}
            />
            <span className="font-mono-tech text-xs font-bold tracking-wider text-white">
              {roomCode}
            </span>
            <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] font-medium text-violet-200">
              {isAutoSyncProvider ? "Auto-Sync" : "Universal"}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleCopyInvite}
              title="Copy Invite URL"
              className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] text-slate-200 transition hover:border-violet-500/50 hover:text-white"
            >
              <Copy className="h-3 w-3" />
              Invite
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Collapse Sidebar"
              className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white"
            >
              <PanelRightClose className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
          {editingName ? (
            <form onSubmit={saveDisplayName} className="flex flex-1 gap-1.5">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full rounded-md border border-violet-500/50 bg-black/50 px-2 py-0.5 text-xs text-white focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="rounded bg-violet-600 px-2 py-0.5 text-[10px] font-semibold text-white"
              >
                Save
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setEditingName(true)}
              className="truncate text-slate-400 hover:text-violet-300"
            >
              You: <span className="font-medium text-slate-200">{preferences.displayName}</span>
            </button>
          )}

          {isHost && (
            <button
              type="button"
              onClick={onToggleHostOnly}
              className={cn(
                "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium transition",
                hostOnlyControl
                  ? "border-violet-500/40 bg-violet-600/20 text-violet-200"
                  : "border-white/10 bg-white/[0.04] text-slate-300"
              )}
            >
              {hostOnlyControl ? (
                <>
                  <Lock className="h-2.5 w-2.5" />
                  Host Only
                </>
              ) : (
                <>
                  <Unlock className="h-2.5 w-2.5" />
                  Open Control
                </>
              )}
            </button>
          )}
        </div>

        {!isAutoSyncProvider && (
          <div className="mt-2.5 rounded-xl border border-white/[0.08] bg-black/35 p-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Room Clock</span>
              <span className="font-mono-tech font-semibold text-violet-300">
                {formatTimestamp(sharedClockSeconds || currentTimeSeconds)}
              </span>
            </div>
            {canControl && (
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={onTriggerReadyCheck}
                  className="flex items-center justify-center gap-1 rounded-lg border border-violet-500/40 bg-violet-600/20 py-1.5 text-[11px] font-medium text-violet-100 hover:bg-violet-600/35"
                >
                  <Timer className="h-3 w-3" />
                  Ready Check
                </button>
                <button
                  type="button"
                  onClick={() => onSyncTimestamp(currentTimeSeconds)}
                  className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] py-1.5 text-[11px] font-medium text-slate-200 hover:border-violet-500/40"
                >
                  <RefreshCw className="h-3 w-3" />
                  Sync Time
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-white/[0.07] px-3.5 py-2 no-scrollbar">
        <Users className="h-3.5 w-3.5 shrink-0 text-violet-400" />
        <span className="font-mono-tech mr-1 text-[11px] text-slate-400">
          {members.length}
        </span>
        {members.map((m) => (
          <span
            key={m.peerId}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-200"
          >
            {m.isHost && <Crown className="h-2.5 w-2.5 text-amber-400" />}
            <span>{m.name}</span>
          </span>
        ))}
      </div>

      <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
        {messages.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-500">
            Room chat is live over WebRTC. Say hello or trigger an SVG reaction below.
          </p>
        ) : (
          messages.map((msg) =>
            msg.kind === "system" ? (
              <div
                key={msg.id}
                className="rounded-lg bg-violet-600/10 px-2.5 py-1.5 text-center text-[11px] text-violet-200 border border-violet-500/20"
              >
                {msg.text}
              </div>
            ) : (
              <div key={msg.id} className="space-y-0.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[11px] font-semibold text-violet-300">
                    {msg.senderName}
                  </span>
                  <span className="font-mono-tech text-[10px] text-slate-600">
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="rounded-xl rounded-tl-sm bg-white/[0.04] px-3 py-2 text-xs leading-relaxed text-slate-200">
                  {msg.text}
                </p>
              </div>
            )
          )
        )}
      </div>

      <div className="border-t border-white/[0.08] p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-1">
          {REACTIONS.map((rx) => (
            <button
              key={rx.type}
              type="button"
              onClick={() => onSendReaction(rx.type)}
              title={rx.label}
              className="flex flex-1 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] py-1.5 transition hover:scale-105 hover:border-violet-500/50 hover:bg-violet-600/15"
            >
              <ReactionSvg type={rx.type} className="h-4 w-4" />
            </button>
          ))}
        </div>

        <form onSubmit={handleChatSubmit} className="flex gap-2">
          <input
            type="text"
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            placeholder="Message room..."
            className="flex-1 rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white transition hover:bg-violet-500"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </motion.aside>
  );
}
