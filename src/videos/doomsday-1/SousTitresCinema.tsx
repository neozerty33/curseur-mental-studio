// ═══════════════════════════════════════════════════════════════════════════
//  TEST DA « SALLE DE CINÉMA » — les sous-titres de cette vidéo (brief de Fabian du 08/12/2026, point 5) :
//   • en haut de l'écran, mot à mot, synchronisés avec la voix (même découpage et même synchro que le moteur) ;
//   • mots normaux : sans-serif condensée (Barlow Condensed), blanche, taille moyenne ;
//   • mots clés et cris (#MOT#) : la même police, très grasse (900) et très grande, blanche, avec un léger slam ;
//   • phrases ironiques (*mot*) : serif italique (Playfair Display), blanche, plus petite ;
//   • une petite ombre douce derrière le texte, pas de contour épais ;
//   • la signature de la chaîne gardée (demande de Fabian) : le « > » au début et le « _ » qui clignote après le dernier mot,
//     dans le style des sous-titres habituels (JetBrains Mono, « > » or atténué, « _ » or).
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {clamp, eBack, eInOut, eOut, prog} from '../../engine/maths';
import {Blocs, Tok} from '../../engine/mots';
import {fenetresBlocs} from '../../engine/SousTitres';
import {C, teinte, VO} from '../../theme';

const HAUT = 236, GAUCHE = 80, LARGEUR = 860;
const T = {s: 72, h: 138, x: 138, e: 68};
// ombre douce en deux couches (proche + large halo) : le texte reste lisible même devant l'écran allumé, sans contour
const OMBRE = '0 2px 4px rgba(0,0,0,0.6), 0 4px 16px rgba(0,0,0,0.75), 0 0 34px rgba(0,0,0,0.55)';
const style = (k: Tok['k']): React.CSSProperties =>
  k === 'e' ? {fontFamily: 'PF', fontStyle: 'italic', fontWeight: 500} : {fontFamily: 'BC', fontWeight: k === 's' ? 500 : 900};
const largeurLettre = (k: Tok['k']) => (k === 'e' ? 0.5 : k === 's' ? 0.43 : 0.5);
const debutMot = (tk: Tok, debutBloc: number) => Math.max(tk.t + VO - 0.05, debutBloc);

export const SousTitresCinema: React.FC<{blocs: Blocs; t: number; duree: number}> = ({blocs, t, duree}) => {
  const fen = fenetresBlocs(blocs, duree);
  return (
    <>
      {blocs.map((b, k) => {
        const {s, e: fin} = fen[k];
        if (t < s - 0.01 || t > fin) return null;
        const sortie = eInOut(prog(t, fin - 0.16, 0.16));
        // le dernier mot déjà apparu (le curseur le suit) ; pas de curseur pendant la sortie du bloc
        let dernierVisible = -1, idx = -1;
        b.forEach((ligne) => ligne.forEach((tk) => { idx++; if (t >= debutMot(tk, s)) dernierVisible = idx; }));
        const clignote = Math.floor(t * 2.2) % 2 === 0;
        let n = -1;
        return (
          <div key={k} style={{position: 'absolute', top: HAUT, left: GAUCHE, width: LARGEUR, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0,
            opacity: 1 - sortie, transform: `translateY(${-sortie * 16}px)`}}>
            {b.map((ligne, li) => {
              const larg = ligne.reduce((a, tk) => a + (tk.pre + tk.core + tk.suf).length * largeurLettre(tk.k) * T[tk.k] + 0.3 * T.s, 0) + (li === 0 ? 0.9 * T.s : 0);
              const sc = Math.min(1, (LARGEUR - 20) / larg);
              return (
                <div key={li} style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', whiteSpace: 'nowrap', lineHeight: 1.04}}>
                  {li === 0 ? <span style={{fontFamily: 'JB', fontWeight: 800, fontSize: T.s * sc, color: C.goldDim, marginRight: 0.3 * T.s * sc, opacity: prog(t, s, 0.2), textShadow: OMBRE}}>&gt;</span> : null}
                  {ligne.map((tk, si) => {
                    n++;
                    const t0 = debutMot(tk, s);
                    const curseur = n === dernierVisible && sortie < 0.01;
                    if (t < t0) return <span key={si} style={{...style(tk.k), fontSize: T[tk.k] * sc, color: 'transparent', marginRight: 0.28 * T.s * sc}}>{tk.pre + tk.core + tk.suf}</span>;
                    const a = t - t0;
                    const gros = tk.k === 'h' || tk.k === 'x';
                    // le slam des mots clés : il arrive plus gros, retombe avec un petit rebond et tremble à peine
                    const sl = gros ? 1 + 0.5 * (1 - eBack(clamp(a / 0.18))) : 1;
                    const tremble = gros ? Math.exp(-a * 12) * Math.sin(a * 90) * 4 : 0;
                    const op = gros ? clamp(a / 0.05) : eOut(clamp(a / 0.12));
                    const dy = gros ? 0 : (1 - eOut(clamp(a / 0.12))) * 10;
                    return (
                      <span key={si} style={{...style(tk.k), display: 'inline-block', position: 'relative', fontSize: T[tk.k] * sc, color: '#FFFFFF', textShadow: OMBRE, marginRight: 0.28 * T.s * sc,
                        opacity: op, transform: `translate(${tremble}px, ${dy}px) scale(${sl})`, transformOrigin: '50% 70%', letterSpacing: gros ? '0.01em' : '0.005em'}}>
                        {tk.pre + tk.core + tk.suf}
                        {curseur ? (
                          <span style={{position: 'absolute', left: '100%', bottom: '0.08em', marginLeft: 4 * sc, fontFamily: 'JB', fontStyle: 'normal', fontWeight: 800, fontSize: T.s * sc, lineHeight: 1, letterSpacing: 0,
                            color: clignote ? C.gold : 'transparent', textShadow: clignote ? `0 0 14px ${teinte(C.gold, 0.7)}` : undefined}}>_</span>
                        ) : null}
                      </span>
                    );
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
