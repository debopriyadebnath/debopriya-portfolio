"use client";

import { allCharms } from "@/lib/charms";
import { useBracelet } from "@/lib/bracelet";

export function Header() {
  const { collected } = useBracelet();
  return (
    <header className="header">
      <a className="header-name" href="#top">Debopriya</a>
      <nav aria-label="Main">
        <a href="#about">About</a>
        <a href="#story">Story</a>
        <a href="#work">Work</a>
        <a href="#contact">Contact</a>
      </nav>
      <a className="header-count" href="#bracelet" aria-label={`Your bracelet: ${collected.length} of ${allCharms.length} charms`}>
        <span className="beads" aria-hidden="true">
          {allCharms.map((id) => <i key={id} className={collected.includes(id) ? "on" : ""} />)}
        </span>
        <span key={collected.length} className="count">{collected.length}/{allCharms.length}</span>
      </a>
    </header>
  );
}
