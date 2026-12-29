"use client";

import { useEffect } from "react";
import { isBotUserAgent } from "../lib/botUserAgent";

// Okunma ancak şu koşullarda sayılır:
// - yazı en az MIN_OPEN_MS açık kalmışsa (sekme arka plana alınsa da süre işler;
//   botlar sayfayı ~5 sn içinde kapatıyor),
// - ziyaretçi en az bir kez sayfayla etkileşmişse (fare, kaydırma, dokunma, tıklama, tuş),
// - tarayıcı otomasyonla sürülmüyorsa ve bilinen bir bot değilse,
// - aynı yazı bu tarayıcıda son DEDUPE_MS içinde sayılmamışsa.
const MIN_OPEN_MS = 10_000;
const DEDUPE_MS = 30 * 60 * 1000;
const INTERACTION_EVENTS = [
  "pointerdown",
  "pointermove",
  "touchstart",
  "wheel",
  "keydown",
] as const;

const storageKey = (postId: string) => `kapdem:viewed:${postId}`;

function countedRecently(postId: string): boolean {
  try {
    const last = Number(window.localStorage.getItem(storageKey(postId)));
    return last > 0 && Date.now() - last < DEDUPE_MS;
  } catch {
    return false;
  }
}

function markCounted(postId: string) {
  try {
    window.localStorage.setItem(storageKey(postId), String(Date.now()));
  } catch {
    // depolama kapalıysa tekrar sayımı engelleyemeyiz; sorun değil
  }
}

export default function ViewCountTracker({ postId }: { postId: string }) {
  useEffect(() => {
    if (!postId) return;
    if (navigator.webdriver || isBotUserAgent(navigator.userAgent)) return;
    if (countedRecently(postId)) return;

    let timeUp = false;
    let interacted = false;
    let done = false;

    const removeInteractionListeners = () => {
      INTERACTION_EVENTS.forEach((e) =>
        window.removeEventListener(e, onInteract, true)
      );
    };

    const maybeSend = () => {
      if (done || !timeUp || !interacted) return;
      done = true;
      cleanup();
      markCounted(postId);
      fetch(`/api/posts/${postId}/view`, {
        method: "POST",
        keepalive: true,
      }).catch(() => {});
    };

    function onInteract() {
      interacted = true;
      removeInteractionListeners();
      maybeSend();
    }

    const timer = setTimeout(() => {
      timeUp = true;
      maybeSend();
    }, MIN_OPEN_MS);

    const cleanup = () => {
      clearTimeout(timer);
      removeInteractionListeners();
    };

    INTERACTION_EVENTS.forEach((e) =>
      window.addEventListener(e, onInteract, { capture: true, passive: true })
    );

    return cleanup;
  }, [postId]);

  return null;
}
