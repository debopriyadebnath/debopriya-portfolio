"use client";

import { useEffect, useRef, useState } from "react";
import { allCharms, charmName } from "@/lib/charms";
import { clearBracelet, clipAll, prefersStill, useBracelet } from "@/lib/bracelet";
import type { Rig } from "@/lib/jewelry/rig";

export function Bracelet() {
  const { collected } = useBracelet();
  const canvas = useRef<HTMLCanvasElement>(null);
  const rig = useRef<Rig | null>(null);
  const latest = useRef(collected);
  const [flat, setFlat] = useState(false);
  const left = allCharms.length - collected.length;

  useEffect(() => {
    latest.current = collected;
    rig.current?.collect(collected);
  }, [collected]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let gone = false;
    // Built only when it is close, so the page never sets up three scenes at once.
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watcher.disconnect();
        import("@/lib/jewelry/rig")
          .then(({ createRig }) => {
            if (gone) return;
            rig.current = createRig(element, {
              kind: "bracelet",
              charms: allCharms,
              collected: latest.current,
              still: prefersStill(),
            });
          })
          .catch(() => !gone && setFlat(true));
      },
      { rootMargin: "300px" },
    );
    watcher.observe(element);
    return () => {
      gone = true;
      watcher.disconnect();
      rig.current?.dispose();
      rig.current = null;
    };
  }, []);

  async function save() {
    const blob = await rig.current?.picture();
    if (!blob) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "my-charm-bracelet.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <div className="bracelet">
      <div className="wrap bracelet-top">
        <h2>{left === 0 ? "That’s the whole set." : collected.length ? "Your bracelet so far." : "Your bracelet is waiting."}</h2>
        <p role="status">
          {left === 0
            ? "Every charm on this page, on one chain. Keep a picture of it."
            : `${collected.length} of ${allCharms.length} charms. The empty rings are ones you haven’t clipped on yet.`}
        </p>
        <div className="actions">
          {left > 0 && <button type="button" className="button" onClick={clipAll}>Clip on the rest</button>}
          {!flat && collected.length > 0 && (
            <button type="button" className={left ? "button quiet" : "button"} onClick={save}>Save a picture</button>
          )}
          {collected.length > 0 && <button type="button" className="button quiet" onClick={clearBracelet}>Start again</button>}
        </div>
      </div>
      {flat ? (
        <p className="wrap bracelet-flat">{collected.map(charmName).join(", ")}</p>
      ) : (
        <canvas ref={canvas} aria-hidden="true" />
      )}
    </div>
  );
}
