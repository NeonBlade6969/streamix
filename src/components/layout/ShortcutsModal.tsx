"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Keyboard, X } from "lucide-react";
import { useUiStore } from "@/store/useStreamixStore";

const SHORTCUTS = [
  { keys: ["/", "Ctrl + K"], label: "Open Command Search" },
  { keys: ["?"], label: "Toggle Keyboard Shortcuts" },
  { keys: ["T"], label: "Toggle Theater / Cinema Mode (Player)" },
  { keys: ["G"], label: "Toggle Ambient Glow Mode (Player)" },
  { keys: ["N"], label: "Next Episode (TV & Anime Player)" },
  { keys: ["P"], label: "Previous Episode (TV & Anime Player)" },
  { keys: ["Space"], label: "Play / Pause (StreamBetter Active)" },
  { keys: ["Esc"], label: "Close Modals or Exit Zen Mode" },
];

export function ShortcutsModal() {
  const { isShortcutsOpen, setShortcutsOpen } = useUiStore();

  return (
    <AnimatePresence>
      {isShortcutsOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setShortcutsOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-lg rounded-2xl p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/40 bg-violet-600/20 text-violet-300">
                  <Keyboard className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-white">
                    Keyboard Shortcuts
                  </h2>
                  <p className="text-xs text-slate-400">
                    Fast navigation and player controls
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShortcutsOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {SHORTCUTS.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <span className="text-slate-300">{item.label}</span>
                  <div className="flex items-center gap-1.5">
                    {item.keys.map((k) => (
                      <kbd
                        key={k}
                        className="font-mono-tech rounded-md border border-white/15 bg-black/50 px-2 py-1 text-[11px] text-violet-200"
                      >
                        {k}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
