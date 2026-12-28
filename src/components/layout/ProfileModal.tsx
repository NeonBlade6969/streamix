"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Sparkles,
  Film,
  Gamepad2,
  Shield,
  Crown,
  Flame,
  Plus,
  Trash2,
  Check,
  Edit3,
  X,
  Users,
} from "lucide-react";
import {
  ProfileAvatarColor,
  ProfileAvatarIcon,
  UserProfile,
  useStreamixStore,
  useUiStore,
} from "@/store/useStreamixStore";
import { cn } from "@/lib/utils";

export const AVATAR_COLORS: Record<
  ProfileAvatarColor,
  { bg: string; border: string; text: string; ring: string }
> = {
  violet: {
    bg: "bg-violet-600/25",
    border: "border-violet-500/60",
    text: "text-violet-300",
    ring: "bg-violet-500",
  },
  cyan: {
    bg: "bg-cyan-500/20",
    border: "border-cyan-400/60",
    text: "text-cyan-300",
    ring: "bg-cyan-400",
  },
  emerald: {
    bg: "bg-emerald-500/20",
    border: "border-emerald-400/60",
    text: "text-emerald-300",
    ring: "bg-emerald-400",
  },
  rose: {
    bg: "bg-rose-500/20",
    border: "border-rose-400/60",
    text: "text-rose-300",
    ring: "bg-rose-400",
  },
  amber: {
    bg: "bg-amber-500/20",
    border: "border-amber-400/60",
    text: "text-amber-300",
    ring: "bg-amber-400",
  },
  indigo: {
    bg: "bg-indigo-500/20",
    border: "border-indigo-400/60",
    text: "text-indigo-300",
    ring: "bg-indigo-400",
  },
};

export const AVATAR_ICONS: Record<ProfileAvatarIcon, React.ElementType> = {
  user: User,
  sparkles: Sparkles,
  film: Film,
  gamepad: Gamepad2,
  shield: Shield,
  crown: Crown,
  flame: Flame,
};

export function ProfileAvatarBadge({
  icon,
  color,
  size = "md",
}: {
  icon: ProfileAvatarIcon;
  color: ProfileAvatarColor;
  size?: "sm" | "md" | "lg";
}) {
  const Icon = AVATAR_ICONS[icon] || User;
  const palette = AVATAR_COLORS[color] || AVATAR_COLORS.violet;
  const sizeCls =
    size === "sm"
      ? "h-7 w-7 rounded-lg"
      : size === "lg"
        ? "h-12 w-12 rounded-2xl"
        : "h-9 w-9 rounded-xl";
  const iconCls =
    size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-6 w-6" : "h-4 w-4";

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center border",
        sizeCls,
        palette.bg,
        palette.border,
        palette.text
      )}
    >
      <Icon className={iconCls} />
    </div>
  );
}

export function ProfileModal() {
  const { isProfilesOpen, setProfilesOpen, pushToast } = useUiStore();
  const {
    profiles,
    activeProfileId,
    switchProfile,
    createProfile,
    updateProfile,
    deleteProfile,
  } = useStreamixStore();

  const [mode, setMode] = useState<"list" | "create" | "edit">("list");
  const [editingProfile, setEditingProfile] = useState<UserProfile | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [iconInput, setIconInput] = useState<ProfileAvatarIcon>("film");
  const [colorInput, setColorInput] = useState<ProfileAvatarColor>("violet");
  const [kidsInput, setKidsInput] = useState(false);

  const openCreate = () => {
    setMode("create");
    setEditingProfile(null);
    setNameInput("");
    setIconInput("film");
    setColorInput("violet");
    setKidsInput(false);
  };

  const openEdit = (profile: UserProfile) => {
    setMode("edit");
    setEditingProfile(profile);
    setNameInput(profile.name);
    setIconInput(profile.avatarIcon);
    setColorInput(profile.avatarColor);
    setKidsInput(profile.isKids);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nameInput.trim();
    if (!clean) return;

    if (mode === "create") {
      createProfile({
        name: clean,
        avatarIcon: iconInput,
        avatarColor: colorInput,
        isKids: kidsInput,
        switchImmediately: true,
      });
      pushToast({
        title: "Profile Created",
        description: `Switched to ${clean}.`,
        variant: "success",
      });
    } else if (mode === "edit" && editingProfile) {
      updateProfile(editingProfile.id, {
        name: clean,
        avatarIcon: iconInput,
        avatarColor: colorInput,
        isKids: kidsInput,
      });
      pushToast({
        title: "Profile Updated",
        description: clean,
        variant: "success",
      });
    }
    setMode("list");
  };

  const handleSwitch = (profile: UserProfile) => {
    switchProfile(profile.id);
    setProfilesOpen(false);
    pushToast({
      title: `Switched to ${profile.name}`,
      description: profile.isKids
        ? "Safe / Kids Filter enabled automatically."
        : "Loaded personal watchlist, continue watching, and preferences.",
      variant: "info",
    });
  };

  return (
    <AnimatePresence>
      {isProfilesOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => {
            setMode("list");
            setProfilesOpen(false);
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-xl rounded-3xl p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-500/40 bg-violet-600/20 text-violet-300">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    {mode === "create"
                      ? "Create Profile"
                      : mode === "edit"
                        ? "Edit Profile"
                        : "Streamix Profiles"}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Isolated watch history, lists, and preferences per viewer
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMode("list");
                  setProfilesOpen(false);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {mode === "list" ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {profiles.map((profile) => {
                    const isActive = profile.id === activeProfileId;
                    return (
                      <motion.div
                        key={profile.id}
                        whileHover={{ scale: 1.02 }}
                        className={cn(
                          "group relative flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition",
                          isActive
                            ? "border-violet-500 bg-violet-600/15 shadow-[0_0_24px_rgba(124,58,237,0.25)]"
                            : "border-white/[0.08] bg-[#0C0C12] hover:border-violet-500/40"
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => handleSwitch(profile)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <ProfileAvatarBadge
                            icon={profile.avatarIcon}
                            color={profile.avatarColor}
                            size="lg"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="truncate text-sm font-bold text-white">
                                {profile.name}
                              </p>
                              {isActive && (
                                <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              )}
                            </div>
                            <p className="mt-0.5 font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                              {profile.isKids ? "Kids Safe Mode" : "Standard Profile"}
                            </p>
                          </div>
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(profile)}
                            title="Edit Profile"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          {profiles.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                deleteProfile(profile.id);
                                pushToast({
                                  title: "Profile Deleted",
                                  description: profile.name,
                                  variant: "info",
                                });
                              }}
                              title="Delete Profile"
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-600/20 hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={openCreate}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-4 text-xs font-semibold text-slate-300 transition hover:border-violet-500/60 hover:bg-violet-600/10 hover:text-white"
                  >
                    <Plus className="h-4 w-4 text-violet-400" />
                    Add New Profile
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-5">
                <div className="flex items-center gap-4">
                  <ProfileAvatarBadge
                    icon={iconInput}
                    color={colorInput}
                    size="lg"
                  />
                  <div className="flex-1 space-y-1.5">
                    <label className="block text-xs font-medium text-slate-300">
                      Profile Name
                    </label>
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="e.g. Cinema Night, Kids, Anime"
                      maxLength={24}
                      required
                      autoFocus
                      className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-violet-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-300">
                    Accent Color
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(AVATAR_COLORS) as ProfileAvatarColor[]).map(
                      (c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setColorInput(c)}
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-xl border transition",
                            colorInput === c
                              ? "border-white scale-110"
                              : "border-white/10 opacity-70 hover:opacity-100"
                          )}
                        >
                          <span
                            className={cn(
                              "h-5 w-5 rounded-full",
                              AVATAR_COLORS[c].ring
                            )}
                          />
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-300">
                    Avatar Emblem
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(AVATAR_ICONS) as ProfileAvatarIcon[]).map(
                      (ic) => {
                        const Icon = AVATAR_ICONS[ic];
                        return (
                          <button
                            key={ic}
                            type="button"
                            onClick={() => setIconInput(ic)}
                            className={cn(
                              "flex h-10 w-10 items-center justify-center rounded-xl border transition",
                              iconInput === ic
                                ? "border-violet-500 bg-violet-600/25 text-white"
                                : "border-white/10 bg-black/40 text-slate-400 hover:text-white"
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/35 px-4 py-3">
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Kids / Safe Profile
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Automatically restricts adult/mature TMDB titles
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={kidsInput}
                    onClick={() => setKidsInput((prev) => !prev)}
                    className={cn(
                      "relative h-5 w-9 rounded-full transition-colors",
                      kidsInput ? "bg-violet-600" : "bg-white/15"
                    )}
                  >
                    <span
                      className={cn(
                        "block h-4 w-4 translate-y-0.5 rounded-full bg-white transition-transform",
                        kidsInput ? "translate-x-4" : "translate-x-0.5"
                      )}
                    />
                  </button>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setMode("list")}
                    className="rounded-xl border border-white/15 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-violet-600 px-5 py-2 text-xs font-semibold text-white hover:bg-violet-500"
                  >
                    {mode === "create" ? "Create Profile" : "Save Changes"}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
