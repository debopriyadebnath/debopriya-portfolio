"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { projects } from "@/lib/charms";
import { chooseProject, prefersStill, useBracelet } from "@/lib/bracelet";
import type { Showcase } from "@/lib/jewelry/showcase";
import { ClipButton } from "./ClipButton";

const steps: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export function Work() {
  const { project: chosen } = useBracelet();
  const canvas = useRef<HTMLCanvasElement>(null);
  const showcase = useRef<Showcase | null>(null);
  const current = useRef(chosen);
  const [flat, setFlat] = useState(false);
  const project = projects.find((item) => item.id === chosen) ?? projects[0];

  useEffect(() => {
    let gone = false;
    import("@/lib/jewelry/showcase")
      .then(({ createShowcase }) => {
        if (gone || !canvas.current) return;
        showcase.current = createShowcase(canvas.current, current.current, prefersStill());
      })
      .catch(() => !gone && setFlat(true));
    return () => {
      gone = true;
      showcase.current?.dispose();
      showcase.current = null;
    };
  }, []);

  useEffect(() => {
    if (current.current === chosen) return;
    current.current = chosen;
    showcase.current?.show(chosen);
  }, [chosen]);

  function onKeyDown(event: KeyboardEvent) {
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const index = projects.findIndex((item) => item.id === chosen);
    const next = projects[(index + step + projects.length) % projects.length].id;
    chooseProject(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  return (
    <section className="work" id="work">
      <div className="wrap">
        <div className="heading">
          <h2>Ideas, meet implementation.</h2>
          <p>Some things I’ve built, some things I’m still figuring out. Pick a charm to open it.</p>
        </div>

        <div className="tray" role="tablist" aria-label="Projects" onKeyDown={onKeyDown}>
          {projects.map((item) => (
            <button
              key={item.id}
              id={`tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={item.id === chosen}
              aria-controls="project"
              tabIndex={item.id === chosen ? 0 : -1}
              onClick={() => chooseProject(item.id)}
            >
              <Image src={`/charms/${item.id}.png`} alt="" width={96} height={120} />
              <span>{item.name}</span>
            </button>
          ))}
        </div>

        <div className="piece" id="project" role="tabpanel" aria-labelledby={`tab-${project.id}`}>
          <div className="piece-stage">
            {flat ? (
              <Image src={`/charms/${project.id}.png`} alt="" width={288} height={360} />
            ) : (
              <canvas ref={canvas} aria-hidden="true" />
            )}
          </div>
          <div className="piece-text" key={project.id}>
            <p className="piece-kind">{project.kind}<span>{project.status}</span></p>
            <h3>{project.name}</h3>
            <p className="piece-summary">{project.summary}</p>
            <p>{project.details}</p>
            <dl>
              <div><dt>My part</dt><dd>{project.role}</dd></div>
              <div><dt>Made with</dt><dd>{project.stack.join(", ")}</dd></div>
            </dl>
            <div className="actions">
              {project.links.map((link, index) => (
                <a key={link.href} className={index ? "button quiet" : "button"} href={link.href} target="_blank" rel="noreferrer">
                  {link.label}
                </a>
              ))}
              <ClipButton id={project.id} name={project.name} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
