"use client";

import { useEffect, useRef, useState } from "react";
import { reviews, services, stats, team } from "@/lib/site";
import { serviceHref } from "@/lib/servicePages";
import { LearnMore, LikeButton } from "./widgets";
import { PopNumber, Reveal, Tilt, WordSwap } from "./fx";

export function HeroWords() {
  return <WordSwap words={["de confianza", "honesto", "rápido"]} />;
}

export function Services() {
  return (
    <div className="grid-s">
      {services.map((s, i) => (
        <div key={s.id} className="slot" style={{ "--i": i } as React.CSSProperties}>
          <Tilt>
            <article className="card">
              <div className="card-top">
                <h3>{s.title}</h3>
                <LikeButton label={s.title} />
              </div>
              <p>{s.text}</p>
              <div className="card-foot">
                <span className="price">{s.from}</span>
                <LearnMore href={serviceHref(s.id)}>Saber más<span className="sr-only"> sobre {s.title}</span></LearnMore>
              </div>
            </article>
          </Tilt>
        </div>
      ))}
    </div>
  );
}

export function Stats() {
  return (
    <div className="stats">
      {stats.map((s) => <PopNumber key={s.label} {...s} />)}
    </div>
  );
}

const initials = (n: string) => n.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export function Team() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <div className="team" onPointerLeave={() => setActive(null)}>
      <ul className="avatars" aria-label="Equipo">
        {team.map((m, i) => (
          <li key={m.name} data-active={active === i || undefined}>
            <button
              type="button"
              className="avatar"
              style={{ "--i": i } as React.CSSProperties}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(i)}
              aria-label={`${m.name}, ${m.role}`}
            >
              {initials(m.name)}
            </button>
          </li>
        ))}
      </ul>
      <p className="team-line" aria-live="polite">
        {active === null ? "Un equipo pequeño que te conoce por tu nombre." : <><b>{team[active].name}</b> · {team[active].role}</>}
      </p>
    </div>
  );
}

/** Reviews as a stack: tap or hover to fan out. The cards are in the HTML for Google; the skeleton only covers them at first. */
export function ReviewStack() {
  const [fan, setFan] = useState(false);
  // Reviews differ in length, so each card's place comes from its real height
  const cards = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = cards.current!;
    const all = [...box.children] as HTMLElement[];
    const ro = new ResizeObserver(() => {
      const first = all[0].offsetHeight;
      let y = 0;
      all.forEach((el, i) => {
        el.style.setProperty("--closed", `${first - el.offsetHeight + i * 14}px`); // bottoms peek out
        el.style.setProperty("--open", `${y}px`);
        y += el.offsetHeight + 14;
      });
      box.style.setProperty("--closed", `${first + (all.length - 1) * 14}px`);
      box.style.setProperty("--open", `${y - 14}px`);
    });
    all.forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, []);
  return (
    <div className="stack" data-fan={fan || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && setFan(true)} onPointerLeave={(e) => e.pointerType === "mouse" && setFan(false)}>
      <div className="sk stack-sk" aria-hidden />
      <div className="stack-cards" ref={cards}>
        {reviews.map((r, i) => (
          <figure key={r.name} className="rev" style={{ "--i": i } as React.CSSProperties}>
            <blockquote>
              <p>“{r.text}”</p>
            </blockquote>
            <figcaption><b>{r.name}</b> · {r.source}</figcaption>
          </figure>
        ))}
      </div>
      <button type="button" className="chip stack-btn" aria-pressed={fan} onClick={() => setFan(!fan)}>{fan ? "Juntar" : "Ver todas"}</button>
    </div>
  );
}
