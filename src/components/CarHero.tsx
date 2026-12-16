"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { parts, partList, type PartId } from "@/lib/parts";
import { HeroWords } from "./Sections";
import { BookButton, LikeButton } from "./widgets";

const Car3D = dynamic(() => import("./Car3D"), { ssr: false });

/** If a phone cannot draw 3D, the page still works as text. */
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

export function CarHero() {
  const stage = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<PartId | null>(null);
  const [step, setStep] = useState(0);
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);

  // Text first. The 3D code and the car download once the page is idle, and drawing stops off screen.
  useEffect(() => {
    const go = () => setLoad(true);
    const idle = "requestIdleCallback" in globalThis; // Safari has no idle callback
    const id = idle ? requestIdleCallback(go, { timeout: 1500 }) : window.setTimeout(go, 400);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(stage.current!);
    return () => { io.disconnect(); if (idle) cancelIdleCallback(id); else clearTimeout(id); };
  }, []);

  const pick = useCallback((id: PartId) => { setStep(0); setOpen(true); setSelected(id); }, []);
  const onOpen = useCallback(() => setOpen(true), []);
  const onReady = useCallback(() => setReady(true), []);
  const intro = !open && !selected, all = open && !selected;

  return (
    <section id="coche" className="stage" ref={stage}>
      <div className="stage-car" data-ready={ready || undefined}>
        {load && <Safe><Car3D open={open} selected={selected} step={step} onOpen={onOpen} onSelect={pick} onReady={onReady} active={visible} /></Safe>}
      </div>
      {!ready && <div className="sk stage-sk" aria-hidden />}

      <div className="cap cap-hero" data-on={intro || undefined} inert={!intro}>
        <h1>Tu taller <HeroWords /> <span className="shimmer-text">en el Garraf.</span></h1>
        <p className="lead">Taller mecánico en Sant Pere de Ribes. Te damos el precio antes de tocar nada.</p>
        <div className="hero-cta"><BookButton size="lg" /></div>
      </div>

      <div className="cap" data-on={all || undefined} inert={!all}>
        <h2>Pieza a pieza.</h2>
        <p className="lead">Toca cualquiera y mira cómo la reparamos.</p>
        <div className="chips" role="group" aria-label="Piezas del coche">
          {partList.map((p) => <button key={p.id} type="button" className="chip" onClick={() => pick(p.id)}>{p.name}</button>)}
        </div>
      </div>

      {selected && <RepairSheet id={selected} step={step} setStep={setStep} close={() => setSelected(null)} />}
      {ready && !selected && <button type="button" className="chip stage-btn" onClick={() => setOpen(!open)}>{open ? "Volver a montarlo" : "Toca el coche para abrirlo"}</button>}
    </section>
  );
}
