"use client";

import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

function EditorialCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    const finePointer = window.matchMedia("(pointer: fine)");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const label = cursor.querySelector<HTMLElement>(".editorial-cursor-label");
    let enabled = false;

    const move = (event: PointerEvent) => {
      if (!enabled || event.pointerType === "touch") return;
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
      cursor.dataset.visible = "true";

      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-cursor]");
      const nextLabel = target?.dataset.cursor ?? "";
      cursor.dataset.active = nextLabel ? "true" : "false";
      if (label && label.textContent !== nextLabel) label.textContent = nextLabel;
    };
    const leave = () => {
      cursor.dataset.visible = "false";
    };
    const sync = () => {
      const nextEnabled = finePointer.matches && !reduceMotion.matches;
      if (nextEnabled === enabled) return;
      enabled = nextEnabled;
      if (enabled) {
        document.documentElement.classList.add("cursor-active");
        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("pointerleave", leave);
      } else {
        document.documentElement.classList.remove("cursor-active");
        cursor.dataset.visible = "false";
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerleave", leave);
      }
    };

    sync();
    finePointer.addEventListener("change", sync);
    reduceMotion.addEventListener("change", sync);
    return () => {
      finePointer.removeEventListener("change", sync);
      reduceMotion.removeEventListener("change", sync);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("cursor-active");
    };
  }, []);

  return (
    <div ref={cursorRef} className="editorial-cursor" aria-hidden="true" data-visible="false" data-active="false">
      <span className="editorial-cursor-ring"><span className="editorial-cursor-dot" /></span>
      <span className="editorial-cursor-label" />
    </div>
  );
}

export default function ScrollSystems({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    let rafId = 0;

    const stop = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      lenis?.destroy();
      lenis = null;
    };
    const start = () => {
      if (reduceMotion.matches || lenis) return;
      lenis = new Lenis({ autoRaf: false, anchors: true, smoothWheel: true, wheelMultiplier: 0.9, lerp: 0.1 });
      if (document.body.style.overflow === "hidden") lenis.stop();
      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    };
    const bodyLock = new MutationObserver(() => {
      if (document.body.style.overflow === "hidden") lenis?.stop();
      else lenis?.start();
    });
    bodyLock.observe(document.body, { attributes: true, attributeFilter: ["style"] });
    const sync = () => {
      stop();
      start();
    };

    start();
    reduceMotion.addEventListener("change", sync);
    return () => {
      reduceMotion.removeEventListener("change", sync);
      bodyLock.disconnect();
      stop();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {children}
      <EditorialCursor />
    </MotionConfig>
  );
}
