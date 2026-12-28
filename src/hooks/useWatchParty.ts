"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type Peer from "peerjs";
import type { DataConnection } from "peerjs";
import { PartyReactionType } from "@/components/ui/BrandIcons";
import { ProviderId } from "@/types/media";

export interface PartyMember {
  peerId: string;
  name: string;
  isHost: boolean;
  joinedAt: number;
}

export interface PartyChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  kind: "chat" | "system";
  timestamp: number;
}

export interface FloatingReaction {
  id: string;
  type: PartyReactionType;
  senderName: string;
  xOffset: number;
}

export type PartySyncPayload =
  | {
      kind: "hello";
      member: PartyMember;
    }
  | {
      kind: "roster";
      members: PartyMember[];
      hostOnlyControl: boolean;
    }
  | {
      kind: "chat";
      message: PartyChatMessage;
    }
  | {
      kind: "reaction";
      reaction: PartyReactionType;
      senderName: string;
    }
  | {
      kind: "sync-command";
      action: "play" | "pause" | "seek";
      seconds?: number;
      senderName: string;
    }
  | {
      kind: "media-switch";
      mediaType: "movie" | "tv" | "anime";
      tmdbId: number;
      season?: number;
      episode?: number;
      providerId: ProviderId;
      senderName: string;
    }
  | {
      kind: "ready-check";
      senderName: string;
      startAtEpoch: number;
    }
  | {
      kind: "sync-timestamp";
      seconds: number;
      senderName: string;
    }
  | {
      kind: "host-control-mode";
      hostOnlyControl: boolean;
    };

interface UseWatchPartyOptions {
  roomCode: string | null;
  displayName: string;
  onRemoteCommand?: (action: "play" | "pause" | "seek", seconds?: number) => void;
  onRemoteMediaSwitch?: (payload: {
    mediaType: "movie" | "tv" | "anime";
    tmdbId: number;
    season?: number;
    episode?: number;
    providerId: ProviderId;
  }) => void;
  onRemoteTimestampSync?: (seconds: number) => void;
}

export function useWatchParty({
  roomCode,
  displayName,
  onRemoteCommand,
  onRemoteMediaSwitch,
  onRemoteTimestampSync,
}: UseWatchPartyOptions) {
  const [status, setStatus] = useState<"idle" | "connecting" | "connected" | "error">("idle");
  const [isHost, setIsHost] = useState(false);
  const [hostOnlyControl, setHostOnlyControl] = useState(true);
  const [members, setMembers] = useState<PartyMember[]>([]);
  const [messages, setMessages] = useState<PartyChatMessage[]>([]);
  const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);
  const [readyCountdown, setReadyCountdown] = useState<number | null>(null);
  const [sharedClockSeconds, setSharedClockSeconds] = useState(0);

  const peerRef = useRef<Peer | null>(null);
  const connectionsRef = useRef<DataConnection[]>([]);
  const myPeerIdRef = useRef<string>("");
  const isHostRef = useRef(false);
  const hostOnlyRef = useRef(true);

  const callbacksRef = useRef({
    onRemoteCommand,
    onRemoteMediaSwitch,
    onRemoteTimestampSync,
  });
  callbacksRef.current = {
    onRemoteCommand,
    onRemoteMediaSwitch,
    onRemoteTimestampSync,
  };

  useEffect(() => {
    hostOnlyRef.current = hostOnlyControl;
  }, [hostOnlyControl]);

  const appendSystemMessage = useCallback((text: string) => {
    setMessages((prev) => [
      ...prev.slice(-80),
      {
        id: `sys_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        senderId: "system",
        senderName: "System",
        text,
        kind: "system",
        timestamp: Date.now(),
      },
    ]);
  }, []);

  const spawnReaction = useCallback(
    (type: PartyReactionType, senderName: string) => {
      const id = `rx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const xOffset = Math.round(Math.random() * 68) + 16;
      setFloatingReactions((prev) => [...prev.slice(-12), { id, type, senderName, xOffset }]);
      setTimeout(() => {
        setFloatingReactions((prev) => prev.filter((r) => r.id !== id));
      }, 2400);
    },
    []
  );

  const broadcast = useCallback((payload: PartySyncPayload) => {
    connectionsRef.current.forEach((conn) => {
      if (conn.open) {
        try {
          conn.send(payload);
        } catch {
          // ignore closed channel
        }
      }
    });
  }, []);

  const startReadyCountdown = useCallback((startAtEpoch: number) => {
    const tick = () => {
      const remainingMs = startAtEpoch - Date.now();
      if (remainingMs <= 0) {
        setReadyCountdown(null);
        return;
      }
      setReadyCountdown(Math.ceil(remainingMs / 1000));
      setTimeout(tick, 200);
    };
    tick();
  }, []);

  const handleIncomingPayload = useCallback(
    (payload: PartySyncPayload, sourceConn?: DataConnection) => {
      switch (payload.kind) {
        case "hello": {
          if (isHostRef.current) {
            setMembers((prev) => {
              const filtered = prev.filter((m) => m.peerId !== payload.member.peerId);
              const updated = [...filtered, payload.member];
              broadcast({
                kind: "roster",
                members: updated,
                hostOnlyControl: hostOnlyRef.current,
              });
              return updated;
            });
            appendSystemMessage(`${payload.member.name} joined the room`);
          }
          break;
        }
        case "roster": {
          setMembers(payload.members);
          setHostOnlyControl(payload.hostOnlyControl);
          break;
        }
        case "host-control-mode": {
          setHostOnlyControl(payload.hostOnlyControl);
          appendSystemMessage(
            payload.hostOnlyControl
              ? "Host enabled Host-Only playback control"
              : "Everyone can now control playback"
          );
          break;
        }
        case "chat": {
          setMessages((prev) => [...prev.slice(-80), payload.message]);
          if (isHostRef.current && sourceConn) {
            connectionsRef.current.forEach((c) => {
              if (c !== sourceConn && c.open) c.send(payload);
            });
          }
          break;
        }
        case "reaction": {
          spawnReaction(payload.reaction, payload.senderName);
          if (isHostRef.current && sourceConn) {
            connectionsRef.current.forEach((c) => {
              if (c !== sourceConn && c.open) c.send(payload);
            });
          }
          break;
        }
        case "sync-command": {
          if (payload.seconds !== undefined) {
            setSharedClockSeconds(payload.seconds);
          }
          callbacksRef.current.onRemoteCommand?.(payload.action, payload.seconds);
          if (isHostRef.current && sourceConn) {
            connectionsRef.current.forEach((c) => {
              if (c !== sourceConn && c.open) c.send(payload);
            });
          }
          break;
        }
        case "media-switch": {
          appendSystemMessage(
            `${payload.senderName} switched to ${
              payload.mediaType === "movie"
                ? "Movie"
                : `S${String(payload.season || 1).padStart(2, "0")}E${String(payload.episode || 1).padStart(2, "0")}`
            }`
          );
          callbacksRef.current.onRemoteMediaSwitch?.({
            mediaType: payload.mediaType,
            tmdbId: payload.tmdbId,
            season: payload.season,
            episode: payload.episode,
            providerId: payload.providerId,
          });
          if (isHostRef.current && sourceConn) {
            connectionsRef.current.forEach((c) => {
              if (c !== sourceConn && c.open) c.send(payload);
            });
          }
          break;
        }
        case "ready-check": {
          appendSystemMessage(`${payload.senderName} started a 3-second Ready Check`);
          startReadyCountdown(payload.startAtEpoch);
          if (isHostRef.current && sourceConn) {
            connectionsRef.current.forEach((c) => {
              if (c !== sourceConn && c.open) c.send(payload);
            });
          }
          break;
        }
        case "sync-timestamp": {
          setSharedClockSeconds(payload.seconds);
          appendSystemMessage(
            `${payload.senderName} synced room timestamp to ${Math.floor(payload.seconds)}s`
          );
          callbacksRef.current.onRemoteTimestampSync?.(payload.seconds);
          if (isHostRef.current && sourceConn) {
            connectionsRef.current.forEach((c) => {
              if (c !== sourceConn && c.open) c.send(payload);
            });
          }
          break;
        }
      }
    },
    [appendSystemMessage, broadcast, spawnReaction, startReadyCountdown]
  );

  useEffect(() => {
    if (!roomCode) {
      setStatus("idle");
      setMembers([]);
      return;
    }

    let cancelled = false;
    const hostPeerId = `streamix-room-${roomCode.toLowerCase().replace(/[^a-z0-9-]/g, "")}`;

    async function connect() {
      setStatus("connecting");
      const { Peer: PeerCtor } = await import("peerjs");
      if (cancelled) return;

      const tryHost = new PeerCtor(hostPeerId, { debug: 0 });

      const wireConnection = (conn: DataConnection) => {
        connectionsRef.current.push(conn);
        conn.on("data", (data) => {
          handleIncomingPayload(data as PartySyncPayload, conn);
        });
        conn.on("close", () => {
          connectionsRef.current = connectionsRef.current.filter((c) => c !== conn);
          if (isHostRef.current) {
            setMembers((prev) => {
              const next = prev.filter((m) => m.peerId !== conn.peer);
              broadcast({
                kind: "roster",
                members: next,
                hostOnlyControl: hostOnlyRef.current,
              });
              return next;
            });
          }
        });
      };

      tryHost.on("open", (id) => {
        if (cancelled) {
          tryHost.destroy();
          return;
        }
        peerRef.current = tryHost;
        myPeerIdRef.current = id;
        isHostRef.current = true;
        setIsHost(true);
        setStatus("connected");
        const me: PartyMember = {
          peerId: id,
          name: displayName || "Host",
          isHost: true,
          joinedAt: Date.now(),
        };
        setMembers([me]);
        appendSystemMessage(`Hosting room ${roomCode}`);
      });

      tryHost.on("connection", (conn) => {
        wireConnection(conn);
      });

      tryHost.on("error", (err) => {
        if (cancelled) return;
        const errType = (err as { type?: string })?.type;
        if (errType === "unavailable-id") {
          tryHost.destroy();
          const guestPeer = new PeerCtor({ debug: 0 });
          peerRef.current = guestPeer;
          isHostRef.current = false;
          setIsHost(false);

          guestPeer.on("open", (guestId) => {
            if (cancelled) {
              guestPeer.destroy();
              return;
            }
            myPeerIdRef.current = guestId;
            const conn = guestPeer.connect(hostPeerId, { reliable: true });
            wireConnection(conn);
            conn.on("open", () => {
              setStatus("connected");
              const me: PartyMember = {
                peerId: guestId,
                name: displayName || "Guest",
                isHost: false,
                joinedAt: Date.now(),
              };
              conn.send({ kind: "hello", member: me } satisfies PartySyncPayload);
              appendSystemMessage(`Connected to room ${roomCode}`);
            });
            conn.on("error", () => {
              setStatus("error");
            });
          });

          guestPeer.on("error", () => {
            setStatus("error");
          });
        } else {
          setStatus("error");
        }
      });
    }

    connect();

    return () => {
      cancelled = true;
      connectionsRef.current.forEach((c) => c.close());
      connectionsRef.current = [];
      peerRef.current?.destroy();
      peerRef.current = null;
    };
  }, [roomCode, displayName, appendSystemMessage, broadcast, handleIncomingPayload]);

  const canControl = isHost || !hostOnlyControl;

  const sendChat = useCallback(
    (text: string) => {
      const clean = text.trim();
      if (!clean) return;
      const message: PartyChatMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        senderId: myPeerIdRef.current || "me",
        senderName: displayName || "Guest",
        text: clean,
        kind: "chat",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev.slice(-80), message]);
      broadcast({ kind: "chat", message });
    },
    [broadcast, displayName]
  );

  const sendReaction = useCallback(
    (reaction: PartyReactionType) => {
      const name = displayName || "Guest";
      spawnReaction(reaction, name);
      broadcast({ kind: "reaction", reaction, senderName: name });
    },
    [broadcast, displayName, spawnReaction]
  );

  const sendSyncCommand = useCallback(
    (action: "play" | "pause" | "seek", seconds?: number) => {
      if (!canControl) return;
      if (seconds !== undefined) setSharedClockSeconds(seconds);
      broadcast({
        kind: "sync-command",
        action,
        seconds,
        senderName: displayName || "Host",
      });
    },
    [broadcast, canControl, displayName]
  );

  const sendMediaSwitch = useCallback(
    (payload: {
      mediaType: "movie" | "tv" | "anime";
      tmdbId: number;
      season?: number;
      episode?: number;
      providerId: ProviderId;
    }) => {
      if (!canControl) return;
      broadcast({
        kind: "media-switch",
        ...payload,
        senderName: displayName || "Host",
      });
    },
    [broadcast, canControl, displayName]
  );

  const triggerReadyCheck = useCallback(() => {
    if (!canControl) return;
    const startAtEpoch = Date.now() + 3000;
    appendSystemMessage(`${displayName || "Host"} started a 3-second Ready Check`);
    startReadyCountdown(startAtEpoch);
    broadcast({
      kind: "ready-check",
      senderName: displayName || "Host",
      startAtEpoch,
    });
  }, [appendSystemMessage, broadcast, canControl, displayName, startReadyCountdown]);

  const syncTimestampToRoom = useCallback(
    (seconds: number) => {
      if (!canControl) return;
      setSharedClockSeconds(seconds);
      broadcast({
        kind: "sync-timestamp",
        seconds,
        senderName: displayName || "Host",
      });
    },
    [broadcast, canControl, displayName]
  );

  const toggleHostOnlyControl = useCallback(() => {
    if (!isHost) return;
    const next = !hostOnlyControl;
    setHostOnlyControl(next);
    broadcast({ kind: "host-control-mode", hostOnlyControl: next });
    appendSystemMessage(
      next
        ? "Host enabled Host-Only playback control"
        : "Everyone can now control playback"
    );
  }, [appendSystemMessage, broadcast, hostOnlyControl, isHost]);

  return {
    status,
    isHost,
    canControl,
    hostOnlyControl,
    members,
    messages,
    floatingReactions,
    readyCountdown,
    sharedClockSeconds,
    sendChat,
    sendReaction,
    sendSyncCommand,
    sendMediaSwitch,
    triggerReadyCheck,
    syncTimestampToRoom,
    toggleHostOnlyControl,
  };
}
