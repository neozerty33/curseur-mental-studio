// ═══════════════════════════════════════════════════════════════════════════
//  LES SOUS-TITRES « TERMINAL »
//  En haut de l'écran : une flèche dorée >, puis les mots qui apparaissent un par un,
//  pile quand la voix les prononce, et un curseur _ qui clignote après le dernier mot.
//  Chaque bloc s'efface quand le suivant arrive (ou 0,5 s après son dernier mot).
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {C, teinte, VO, ZONE} from '../theme';
import {eInOut, eOut, lerp, prog} from './maths';
import {Blocs, Tok} from './mots';

const TAILLE = {s: 54, e: 88, h: 88, x: 80}; // taille des lettres selon le style du mot
const LARG = {s: 0.6, e: 0.6, h: 0.64, x: 0.66}; // largeur moyenne d'une lettre (pour savoir si la ligne tient)
const MAINTIEN_MIN = 0.5; // le dernier mot reste au moins 0,5 s à l'écran
const OMBRE = '0 2px 10px rgba(0,0,0,0.75)';

const largeurLigne = (ligne: Tok[]) => ligne.reduce((a, tk) => a + (tk.pre + tk.core + tk.suf).length * LARG[tk.k] * TAILLE[tk.k] + (tk.k === 'x' ? TAILLE.x * 0.36 : 0) + 22, 30);

// quand chaque bloc apparaît et disparaît
export const fenetresBlocs = (blocs: Blocs, duree: number) => {
  const debut = blocs.map((b) => b[0][0].t + VO - 0.12);
  const w: {s: number; e: number}[] = [];
  for (let k = 0; k < blocs.length; k++) {
    const toks = blocs[k].flat();
    const dernier = toks[toks.length - 1].t + VO - 0.05;
    const s = Math.max(debut[k], k > 0 ? w[k - 1].e + 0.03 : 0);
    const suivant = k + 1 < blocs.length ? debut[k + 1] - 0.03 : duree + 1;
    w.push({s, e: Math.max(suivant, dernier + MAINTIEN_MIN)});
  }
  return w;
};

const Mot: React.FC<{tk: Tok; t: number; sc: number; curseur: boolean; dernier: boolean; debutBloc: number}> = ({tk, t, sc, curseur, dernier, debutBloc}) => {
  const t0 = Math.max(tk.t + VO - 0.05, debutBloc);
  const e = eOut(prog(t, t0, tk.k === 's' ? 0.28 : 0.36));
  const taille = TAILLE[tk.k] * sc;
  const pulse = Math.exp(-Math.pow((t - t0 - 0.15) / 0.18, 2)); // un petit éclat juste après l'apparition
  const base: React.CSSProperties = {display: 'inline-block', position: 'relative', marginRight: dernier ? 0 : 0.42 * TAILLE.s * sc, opacity: e, whiteSpace: 'nowrap'};
  const clignote = Math.floor(t * 2.2) % 2 === 0;
  const car = curseur ? (
    <span style={{fontFamily: 'JB', fontWeight: 800, color: clignote ? C.gold : 'transparent', fontSize: TAILLE.s * sc, marginLeft: 4, textShadow: clignote ? `0 0 14px ${teinte(C.gold, 0.7)}` : undefined}}>_</span>
  ) : null;
  if (tk.k === 's') {
    // mot normal : blanc, il monte légèrement en apparaissant
    return (
      <span style={{...base, fontFamily: 'JB', fontWeight: 700, fontSize: taille, lineHeight: 1.18, color: 'rgba(255,255,255,0.93)', textShadow: OMBRE, transform: `translateY(${(1 - e) * 24}px)`}}>
        {tk.pre + tk.core + tk.suf}
        {car}
      </span>
    );
  }
  if (tk.k === 'e') {
    // mot doré : il brille, et un soulignement doré se trace de gauche à droite
    const u = eInOut(prog(t, t0 + 0.12, 0.35));
    return (
      <span style={{...base, fontFamily: 'JB', fontWeight: 800, fontSize: taille, lineHeight: 1.12, color: C.gold, textShadow: `0 0 ${8 + 16 * pulse}px ${teinte(C.gold, 0.45 + 0.35 * pulse)}, ${OMBRE}`, transform: `translateY(${(1 - e) * 26}px)`}}>
        {tk.pre}
        <span style={{position: 'relative', display: 'inline-block'}}>
          {tk.core}
          <span style={{position: 'absolute', left: 0, right: 0, bottom: '0.02em', height: '0.075em', background: C.gold, boxShadow: `0 0 6px ${teinte(C.gold, 0.7)}`, transform: `scaleX(${u})`, transformOrigin: 'left center'}} />
        </span>
        {tk.suf}
        {car}
      </span>
    );
  }
  if (tk.k === 'h') {
    // mot crié : gros, blanc, il « tombe » de plus grand à sa taille
    return (
      <span style={{...base, fontFamily: 'SG', fontWeight: 700, fontSize: taille, lineHeight: 1.1, letterSpacing: '0.01em', color: C.fg, transform: `scale(${lerp(1.18, 1, e)})`, textShadow: `0 0 ${8 + 22 * (1 - e)}px rgba(255,255,255,${0.22 + 0.4 * (1 - e)}), ${OMBRE}`}}>
        {tk.pre + tk.core + tk.suf}
        {car}
      </span>
    );
  }
  // chiffre : une cartouche dorée se déroule derrière, puis le chiffre apparaît en noir dessus
  const bx = eInOut(prog(t, t0, 0.3));
  return (
    <span style={{...base, opacity: 1, fontFamily: 'SG', fontWeight: 700, fontSize: taille, lineHeight: 1.12, color: C.fg, textShadow: OMBRE}}>
      {tk.pre ? <span style={{opacity: e}}>{tk.pre}</span> : null}
      <span style={{position: 'relative', display: 'inline-block', padding: '0 0.16em', zIndex: 0}}>
        <span style={{position: 'absolute', inset: '0.04em 0', background: C.gold, boxShadow: `0 0 ${8 + 24 * pulse}px ${teinte(C.gold, 0.45 + 0.4 * pulse)}`, transform: `scaleX(${bx})`, transformOrigin: 'left center', zIndex: -1}} />
        <span style={{color: C.ink, opacity: prog(t, t0 + 0.1, 0.18), textShadow: 'none'}}>{tk.core}</span>
      </span>
      {tk.suf ? <span style={{opacity: e}}>{tk.suf}</span> : null}
      {car}
    </span>
  );
};

export const SousTitres: React.FC<{blocs: Blocs; t: number; duree: number}> = ({blocs, t, duree}) => {
  const fen = fenetresBlocs(blocs, duree);
  return (
    <>
      {blocs.map((b, k) => {
        const {s, e: fin} = fen[k];
        if (t < s - 0.01 || t > fin) return null;
        const xo = eInOut(prog(t, fin - 0.25, 0.25)); // la sortie : le bloc monte et s'efface
        const toks = b.flat();
        let dernierVisible = -1;
        toks.forEach((tk, i) => {
          if (t >= Math.max(tk.t + VO - 0.05, s)) dernierVisible = i;
        });
        let gi = 0;
        return (
          <div key={k} style={{position: 'absolute', top: ZONE.soustitresHaut, left: ZONE.soustitresGauche, width: ZONE.soustitresLargeur, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, opacity: 1 - xo, transform: `translateY(${-xo * 20}px)`}}>
            {b.map((ligne, li) => {
              const sc = Math.min(1, (ZONE.soustitresLargeur - 20) / largeurLigne(ligne)); // si la ligne est trop longue, on la rétrécit
              return (
                <div key={li} style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', whiteSpace: 'nowrap'}}>
                  {li === 0 ? <span style={{fontFamily: 'JB', fontWeight: 800, fontSize: TAILLE.s * sc, color: C.goldDim, marginRight: 0.42 * TAILLE.s * sc, opacity: prog(t, s, 0.2), textShadow: OMBRE}}>&gt;</span> : null}
                  {ligne.map((tk, si) => {
                    const idx = gi++;
                    return <Mot key={si} tk={tk} t={t} sc={sc} curseur={idx === dernierVisible && xo < 0.01} dernier={si === ligne.length - 1} debutBloc={s} />;
                  })}
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );
};
