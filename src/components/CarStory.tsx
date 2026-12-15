"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { parts, partList, type PartId } from "@/lib/parts";
import { chapters } from "@/lib/story";
import { HeroWords } from "./Sections";
import { BookButton, LikeButton } from "./widgets";

gsap.registerPlugin(ScrollTrigger, useGSAP);
const Car3D = dynamic(() => import("./Car3D"), { ssr: false });

/** If a phone cannot draw 3D, the story still works as text. */
class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? null : this.props.children; }
}

function RepairSheet({ id, step, setStep, close }: { id: PartId; step: number; setStep: (n: number) => void; close: () => void }) {
  const part = parts[id], last = part.steps.length - 1;
  const [loading, setLoading] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setLoading(true);
    ref.current?.focus({ preventScroll: true });
    const t = setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(t);
  }, [id]);
  return (
    <div className="sheet" ref={ref} tabIndex={-1} role="dialog" aria-label={`Reparación: ${part.name}`} data-lenis-prevent onKeyDown={(e) => e.key === "Escape" && close()}>
      {loading ? (
        <div className="panel-sk" aria-hidden><div className="sk sk-l1" /><div className="sk sk-l2" /><div className="sk sk-l3" /><div className="sk sk-l2" /></div>
      ) : (
        <div className="panel-in">
          <div className="panel-top">
            <div>
              <p className="eyebrow">{part.tag}</p>
              <h3>{part.name}</h3>
            </div>
            <LikeButton label={part.name} />
            <button type="button" className="sheet-x" onClick={close} aria-label="Cerrar">
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          </div>
          <div className="prog" role="group" aria-label="Pasos">
            {part.steps.map((s, i) => <button key={s} type="button" aria-label={`Paso ${i + 1}: ${s}`} aria-current={i === step ? "step" : undefined} data-on={i <= step || undefined} onClick={() => setStep(i)} />)}
          </div>
          <p className="step-now" aria-live="polite"><span className="num">{step + 1}</span><span key={step} className="step-txt">{part.steps[step]}</span></p>
          <div className="step-ctl">
            <button type="button" className="btn btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}><span>Anterior</span></button>
            {step < last
              ? <button type="button" className="btn" onClick={() => setStep(step + 1)}><span>Siguiente paso</span></button>
              : <BookButton>Reservar cita</BookButton>}
          </div>
          <p className="facts"><span>{part.time}</span><span>{part.price}</span></p>
        </div>
      )}
    </div>
  );
}

export function CarStory() {
  const wrap = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const openedAt = useRef(0);
  const [chapter, setChapter] = useState(0);
  const [selected, setSelected] = useState<PartId | null>(null);
  const [step, setStep] = useState(0);
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);

  // Scroll drives the car: one number, read by the 3D scene every frame. No React work while scrolling.
  useGSAP(() => {
    // a phone's address bar resizing re-measures the page: that is not the visitor scrolling
    let refreshing = false;
    const start = () => { refreshing = true; }, end = () => { refreshing = false; };
    ScrollTrigger.addEventListener("refreshInit", start);
    ScrollTrigger.addEventListener("refresh", end);
    ScrollTrigger.create({
      trigger: wrap.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => {
        progress.current = s.progress;
        gsap.set(".story-bar i", { scaleX: s.progress });
        setChapter(Math.round(s.progress * (chapters.length - 1)));
        if (!refreshing && Math.abs(scrollY - openedAt.current) > innerHeight * 0.3) setSelected(null); // scrolling on closes the sheet
      },
    });
    return () => { ScrollTrigger.removeEventListener("refreshInit", start); ScrollTrigger.removeEventListener("refresh", end); };
  }, { scope: wrap });

  // Text first. The 3D code and the car download once the page is idle.
  useEffect(() => {
    const go = () => setLoad(true);
    const idle = "requestIdleCallback" in globalThis; // Safari has no idle callback
    const id = idle ? requestIdleCallback(go, { timeout: 1500 }) : window.setTimeout(go, 400);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(wrap.current!);
    return () => { io.disconnect(); if (idle) cancelIdleCallback(id); else clearTimeout(id); };
  }, []);

  const pick = useCallback((id: PartId) => { openedAt.current = scrollY; setStep(0); setSelected(id); }, []);
  const onReady = useCallback(() => setReady(true), []);

  return (
    <section className="story" ref={wrap} style={{ "--n": chapters.length } as React.CSSProperties}>
      <span id="coche" className="story-anchor" />
      <div className="story-stage" data-open={selected || undefined}>
        <div className="story-car" data-ready={ready || undefined}>
          {load && <Safe><Car3D progress={progress} selected={selected} step={step} onSelect={pick} onReady={onReady} active={visible} /></Safe>}
        </div>
        {!ready && <div className="sk story-sk" aria-hidden />}

        {chapters.map((c, i) => {
          const live = chapter === i && !selected;
          if (i === 0) return (
            <div key={c.id} className="cap cap-hero" data-on={live || undefined} inert={!live}>
              <h1>Tu coche <HeroWords /> <span className="shimmer-text">hoy mismo.</span></h1>
              <p className="lead">Pide cita en 30 segundos. Te damos el precio antes de tocar nada.</p>
              <div className="hero-cta"><BookButton size="lg" /></div>
            </div>
          );
          return (
            <div key={c.id} className="cap" data-on={live || undefined} data-past={chapter > i || undefined} inert={!live}>
              <h2>{c.title}</h2>
              <p className="lead">{c.text}</p>
              {c.part && <button type="button" className="btn btn-ghost" onClick={() => pick(c.part!)}><span>Ver la reparación</span></button>}
              {c.id === "todo" && (
                <div className="chips" role="group" aria-label="Piezas del coche">
                  {partList.map((p) => <button key={p.id} type="button" className="chip" onClick={() => pick(p.id)}>{p.name}</button>)}
                </div>
              )}
              {c.id === "listo" && <BookButton size="lg" />}
            </div>
          );
        })}

        {selected && <RepairSheet id={selected} step={step} setStep={setStep} close={() => setSelected(null)} />}
        <p className="story-hint" data-on={(ready && chapter === 0 && !selected) || undefined} aria-hidden>Desliza para abrirlo</p>
        <div className="story-bar" aria-hidden><i /></div>
      </div>
    </section>
  );
}
