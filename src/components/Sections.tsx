"use client";

import { useEffect, useState } from "react";
import { reviews, services, stats, team } from "@/lib/site";
import { LearnMore, LikeButton } from "./widgets";
import { PopNumber, Reveal, Tilt, WordSwap } from "./fx";

export function HeroWords() {
  return <WordSwap words={["arreglado", "revisado", "seguro", "listo"]} />;
}

export function Services() {
  return (
    <div className="grid-s">
      {services.map((s, i) => (
        <Reveal key={s.id} delay={(i % 2) * 0.08}>
          <Tilt>
            <article className="card">
              <div className="card-top">
                <span className="card-n num" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                <LikeButton label={s.title} />
              </div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <div className="card-foot">
                <span className="price">{s.from}</span>
                <LearnMore href="/#contacto">Saber más</LearnMore>
              </div>
            </article>
          </Tilt>
        </Reveal>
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
              onClick={() => setActive(active === i ? null : i)}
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

/** Reviews as a stack: tap or hover to fan out. Skeleton shows first, then the cards reveal. */
export function ReviewStack() {
  const [fan, setFan] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 500);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="stack" data-fan={fan || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && setFan(true)} onPointerLeave={(e) => e.pointerType === "mouse" && setFan(false)}>
      {!ready && <div className="sk stack-sk" aria-hidden />}
      {ready && (
        <div className="stack-cards">
          {reviews.map((r, i) => (
            <figure key={r.name} className="rev" style={{ "--i": i } as React.CSSProperties}>
              <blockquote>
                <p>“{r.text}”</p>
              </blockquote>
              <figcaption><b>{r.name}</b> · {r.car}</figcaption>
            </figure>
          ))}
        </div>
      )}
      <button type="button" className="chip stack-btn" aria-pressed={fan} onClick={() => setFan(!fan)}>{fan ? "Juntar" : "Ver todas"}</button>
    </div>
  );
}
