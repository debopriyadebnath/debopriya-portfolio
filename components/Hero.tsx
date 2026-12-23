"use client";

import { useEffect, useRef, useState } from "react";
import { allCharms, charmName, projects, type CharmId } from "@/lib/charms";
import { chooseProject, clip, prefersStill } from "@/lib/bracelet";
import { NAMEPLATE_PATH } from "@/lib/jewelry/nameplate";

// Left to right along the necklace. Phones show the four on the nameplate.
const order: CharmId[] = ["camera", "ecolocal", "hermony", "lifeos", "library", "zentry", "nib", "bow", "tram"];
const phoneOrder: CharmId[] = ["hermony", "lifeos", "ecolocal", "zentry"];

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"loading" | "live" | "flat">("loading");
  const [hovered, setHovered] = useState<CharmId | null>(null);

  useEffect(() => {
    let rig: { dispose: () => void } | undefined;
    let gone = false;
    import("@/lib/jewelry/rig")
      .then(({ createRig }) => {
        if (gone || !canvas.current) return;
        const { clientWidth, clientHeight } = canvas.current;
        rig = createRig(canvas.current, {
          kind: "necklace",
          charms: clientWidth / clientHeight < 0.8 ? phoneOrder : order,
          still: prefersStill(),
          onHover: setHovered,
          onPick(id) {
            clip(id);
            const isProject = projects.some((project) => project.id === id);
            if (isProject) chooseProject(id);
            document.getElementById(isProject ? "work" : "moments")?.scrollIntoView();
          },
        });
        setMode("live");
      })
      .catch(() => !gone && setMode("flat"));
    return () => {
      gone = true;
      rig?.dispose();
    };
  }, []);

  return (
    <section className={`hero ${mode}`} id="top">
      <h1 className="sr-only">Debopriya Debnath</h1>
      {mode === "flat" && (
        <svg className="hero-flat" viewBox="-520 -200 1040 400" aria-hidden="true">
          <path transform="scale(1,-1)" d={NAMEPLATE_PATH} />
        </svg>
      )}
      <canvas ref={canvas} className="hero-canvas" aria-hidden="true" />
      <div className="hero-foot">
        <p className="hero-intro">
          A woman in tech, romanticising everything ♡ I’m an Electronics &amp; Computer Science student in Kolkata who
          builds full-stack products and explores AI.
        </p>
        <p className="hero-hint" aria-hidden="true">
          {mode === "flat" ? "" : hovered ? charmName(hovered) : `Grab a charm. There are ${allCharms.length} to collect.`}
        </p>
        <div className="actions">
          <a className="button" href="#story">Read my story</a>
          <a className="button quiet" href="#work">See my work</a>
        </div>
      </div>
    </section>
  );
}
