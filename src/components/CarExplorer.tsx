"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { parts, partList, type PartId } from "@/lib/parts";
import { BookButton, LikeButton } from "./widgets";

const Car3D = dynamic(() => import("./Car3D"), { ssr: false });

const icons: Record<PartId, string> = {
  motor: "M4 9h3V7h4v2h3l2 2h2v6h-2l-2 2H7l-3-3z",
  frenos: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z",
  suspension: "M9 3h6M9 7h6M9 11h6M9 15h6M12 15v6",
  escape: "M3 14h10a4 4 0 0 0 4-4V6M17 6h3",
  bateria: "M5 8h14v10H5zM8 5h2v3H8zM14 5h2v3h-2zM10 13h4",
  luces: "M4 12c0-4 3-7 8-7v14c-5 0-8-3-8-7zM16 8h5M16 12h5M16 16h5",
  neumaticos: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  interior: "M7 4h4v10h6v6H7z",
};

function Skeleton() {
  return (
    <div className="panel-sk" aria-hidden>
      <div className="sk sk-l1" /><div className="sk sk-l2" /><div className="sk sk-l3" /><div className="sk sk-l2" />
    </div>
  );
}

export function CarExplorer() {
  const [selected, setSelected] = useState<PartId | null>(null);
  const [step, setStep] = useState(0);
  const [all, setAll] = useState(false);
  const [loading, setLoading] = useState(false);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  // Only download Three.js when the stage is close to the screen
  useEffect(() => {
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px" });
    // stop rendering while the car is off screen: saves battery and keeps scrolling smooth
    const vis = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) { near.observe(wrap.current); vis.observe(wrap.current); }
    return () => { near.disconnect(); vis.disconnect(); };
  }, []);

  const pick = useCallback((id: PartId) => {
    setSelected(id);
    setStep(0);
    setLoading(true);
    setTimeout(() => setLoading(false), 650);
  }, []);

  // chips sit under the car: bring the car back into view so you can watch it come apart
  const showStage = () => {
    const r = wrap.current?.getBoundingClientRect();
    if (r && (r.top < 70 || r.bottom > innerHeight)) wrap.current!.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const clear = useCallback(() => { setSelected(null); setStep(0); }, []);
  const part = selected ? parts[selected] : null;
  const last = part ? part.steps.length - 1 : 0;

  return (
    <div className="explorer">
      <div className="stage" ref={wrap}>
        {near ? <Car3D selected={selected} step={step} all={all} onSelect={pick} onPick={clear} active={visible} /> : <div className="stage-sk sk" aria-hidden />}
        <p className="stage-hint" aria-hidden>Arrastra para girar · toca una pieza</p>
        <button type="button" className="chip stage-btn" aria-pressed={all} onClick={() => { setAll(!all); if (selected) clear(); }}>
          {all ? "Montar" : "Desmontar todo"}
        </button>
      </div>

      <div className="parts" role="group" aria-label="Piezas del coche">
        {partList.map((p) => (
          <button key={p.id} type="button" className="part-btn" aria-pressed={selected === p.id} onClick={() => { pick(p.id); showStage(); }}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden><path d={icons[p.id]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span>{p.name}</span>
          </button>
        ))}
      </div>

      <div className="panel" aria-live="polite">
        {!part && (
          <p className="panel-empty">Toca el motor, los frenos o cualquier pieza y verás cómo la desmontamos, paso a paso.</p>
        )}
        {part && loading && <Skeleton />}
        {part && !loading && (
          <div className="panel-in" key={part.id}>
            <div className="panel-top">
              <div>
                <span className="tag">{part.tag}</span>
                <h3>{part.name}</h3>
              </div>
              <LikeButton label={part.name} />
            </div>
            <p className="panel-problem"><b>¿Te suena?</b> {part.problem}</p>
            <ol className="steps">
              {part.steps.map((s, i) => (
                <li key={s} data-state={i === step ? "now" : i < step ? "done" : "next"}>
                  <button type="button" onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}>
                    <span className="num step-n">{i + 1}</span>
                    <span>{s}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="step-ctl">
              <button type="button" className="btn btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}><span>Anterior</span></button>
              <button type="button" className="btn btn-ghost" disabled={step === last} onClick={() => setStep(step + 1)}><span>Siguiente</span></button>
            </div>
            <dl className="facts">
              <div><dt>Tiempo</dt><dd>{part.time}</dd></div>
              <div><dt>Precio</dt><dd>{part.price}</dd></div>
            </dl>
            <BookButton className="btn-block">Reservar cita para {part.name.toLowerCase()}</BookButton>
          </div>
        )}
      </div>
    </div>
  );
}
