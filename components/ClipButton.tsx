"use client";

import type { CharmId } from "@/lib/charms";
import { clip, unclip, useBracelet } from "@/lib/bracelet";

export function ClipButton({ id, name }: { id: CharmId; name: string }) {
  const on = useBracelet().collected.includes(id);
  return (
    <button type="button" className="clip" aria-pressed={on} onClick={() => (on ? unclip(id) : clip(id))}>
      <span className="clip-ring" aria-hidden="true" />
      <span>
        {on ? "On your bracelet" : "Clip to my bracelet"}
        <span className="sr-only">: {name}</span>
      </span>
    </button>
  );
}
