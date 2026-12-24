"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { prefersStill } from "@/lib/bracelet";
import { chapters } from "@/lib/site";

export function Story() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [live, setLive] = useState(false);
  const [here, setHere] = useState(0);

  useEffect(() => {
    const track = section.current;
    const element = canvas.current;
    const items = list.current ? ([...list.current.children] as HTMLElement[]) : [];
    if (!track || !element) return;
    let story: { dispose: () => void } | undefined;
    let gone = false;

    // The words travel right to left with the chain, so scrolling down reads left to right.
    const onMove = (place: number) => {
      items.forEach((item, index) => {
        const away = index - place;
        const shown = Math.max(0, 1 - Math.abs(away) * 1.9);
        item.style.transform = `translateX(${(away * 85).toFixed(2)}vw)`;
        item.style.opacity = shown.toFixed(3);
      });
      setHere(Math.round(place));
    };

    const loader = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        loader.disconnect();
        import("@/lib/jewelry/story")
          .then(({ createStory }) => {
            if (gone) return;
            story = createStory(element, track, chapters, prefersStill(), onMove);
            setLive(true);
          })
          .catch(() => {
            // Without WebGL each chapter keeps its picture and reads as a normal list.
          });
      },
      { rootMargin: "900px" },
    );
    loader.observe(track);

    return () => {
      gone = true;
      loader.disconnect();
      story?.dispose();
      for (const item of items) item.removeAttribute("style");
    };
  }, []);

  return (
    <section
      ref={section}
      className={live ? "story live" : "story"}
      id="story"
      style={live ? { height: `${chapters.length * 105}svh` } : undefined}
    >
      <div className="story-stage">
        <canvas ref={canvas} aria-hidden="true" />
        <ol className="chapters" ref={list}>
          {chapters.map((chapter, index) => (
            <li key={chapter.title}>
              <Image src={`/charms/${chapter.charm}.png`} alt="" width={224} height={280} />
              <div>
                {chapter.when && <p className="chapter-when">{chapter.when}</p>}
                {index === 0 ? <h2>{chapter.title}</h2> : <h3>{chapter.title}</h3>}
                {chapter.where && <p className="chapter-where">{chapter.where}</p>}
                <p>{chapter.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="story-beads" aria-hidden="true">
          {chapters.map((chapter, index) => (
            <i key={chapter.title} className={index <= here ? "on" : ""} />
          ))}
        </div>
      </div>
    </section>
  );
}
