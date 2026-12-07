// ═══════════════════════════════════════════════════════════════════════════
//  LES SOUS-TITRES « PREMIUM » (demande de Fabian, 07/12/2026). Même mise en page et même synchro que ceux
//  du moteur (src/engine/SousTitres.tsx : fenêtres des blocs, un mot pile quand il est dit), nouveau style :
//   • terminal : JetBrains Mono Regular, #EDE8DC, ombre douce (flou 10 px, noir 40 %) — plus aucun contour épais ;
//   • mots clés (*mot*, #MOT#, [chiffre]) : la MÊME police que le terminal (JetBrains Mono, en ExtraBold —
//     demande de Fabian), espacement +3,5 %, dégradé doré #F3E2B3 → #D4AF37 → #A67C2E, liseré clair de 1 px
//     en haut, petit halo diffus sur les cris (Cinzel et Montserrat ExtraBold ont été testés puis écartés) ;
//   • l'arrivée des mots : le terminal sort d'un flou qui se dissipe ; les lettres des mots clés tombent une à une,
//     puis un balayage lumineux les traverse ; la cartouche [2027] trace son cadre gravé ;
//   • un seul gros mot clé à la fois : quand un nouveau arrive, le précédent redescend à une taille discrète.
// ═══════════════════════════════════════════════════════════════════════════
import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {eInOut, eOut, lerp, prog} from '../engine/maths';
import {Blocs, Tok} from '../engine/mots';
import {fenetresBlocs} from '../engine/SousTitres';
import {VO, ZONE} from '../theme';

export type PoliceMots = 'JB';

// la police d'affichage des textes de la scène (Anton : très grasse et serrée, comme le logo « THE POLICE »
// envoyé par Fabian), à côté de JetBrains Mono et Space Grotesk (chargées par le moteur)
export const usePolicesPremium = () => {
  const [h] = useState(() => delayRender('polices premium'));
  useEffect(() => {
    const liste: [string, string, FontFaceDescriptors][] = [
      ['Anton', 'fonts/Anton-400.woff2', {weight: '400'}],
    ];
    Promise.all(liste.map(([n, f, d]) => new FontFace(n, `url(${staticFile(f)})`, d).load().then((ff) => {
      (document.fonts as unknown as Set<FontFace>).add(ff);
    }))).then(() => continueRender(h));
  }, [h]);
};

export const TERMINAL = '#EDE8DC';
export const DEGRADE_OR = 'linear-gradient(180deg, #F3E2B3 0%, #E9D08A 28%, #D4AF37 56%, #A67C2E 100%)';
const OMBRE_TEXTE = '0 2px 10px rgba(0,0,0,0.4)';
const OMBRE_FILTRE = 'drop-shadow(0 3px 10px rgba(0,0,0,0.4))';
const LISERE = 'drop-shadow(0 -1px 0 rgba(255,247,226,0.85))';
const HALO_CRI = 'drop-shadow(0 0 16px rgba(243,226,179,0.42))';
const TAILLE = {s: 50, e: 80, h: 92, x: 72};
const REDUIT = 0.56; // la taille d'un mot clé quand un autre prend la vedette
const police = (p: PoliceMots) => ({fontFamily: p, fontWeight: 800});
const largeurLettre = (_p: PoliceMots) => 0.6;
const cle = (tk: Tok) => tk.k !== 's';
const debutMot = (tk: Tok, debutBloc: number) => Math.max(tk.t + VO - 0.05, debutBloc);

// les lettres d'un mot clé : elles tombent une à une, puis un balayage lumineux les traverse
const MotCle: React.FC<{texte: string; t: number; t0: number; taille: number; p: PoliceMots; cri: boolean}> = ({texte, t, t0, taille, p, cri}) => {
  const lettres = Array.from(texte);
  const fin = t0 + 0.028 * lettres.length + 0.2;
  const xb = lerp(-20, 120, eInOut(prog(t, fin, 0.5))); // la position du balayage (en %)
  const commun: React.CSSProperties = {...police(p), fontSize: taille, letterSpacing: '0.035em', lineHeight: 1.08, fontKerning: 'none', whiteSpace: 'nowrap'};
  const filtre = [LISERE, OMBRE_FILTRE, cri ? HALO_CRI : ''].filter(Boolean).join(' ');
  return (
    <span style={{position: 'relative', display: 'inline-block', filter: filtre}}>
      {lettres.map((l, i) => {
        const e = eOut(prog(t, t0 + 0.028 * i, 0.26));
        return (
          <span key={i} style={{...commun, display: 'inline-block', backgroundImage: DEGRADE_OR, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', opacity: Math.min(1, e * 1.4),
            transform: `translateY(${-(1 - e) * 0.6}em) rotate(${-(1 - e) * 9}deg)`, filter: e < 0.99 ? `blur(${(1 - e) * 6}px)` : undefined}}>{l === ' ' ? ' ' : l}</span>
        );
      })}
      {t > fin && xb < 118 ? (
        <span style={{...commun, position: 'absolute', left: 0, top: 0, color: 'transparent', WebkitBackgroundClip: 'text', backgroundClip: 'text',
          backgroundImage: `linear-gradient(100deg, rgba(255,252,240,0) ${xb - 12}%, rgba(255,252,240,0.95) ${xb}%, rgba(255,252,240,0) ${xb + 12}%)`}}>{texte.replace(/ /g, ' ')}</span>
      ) : null}
    </span>
  );
};

const Mot: React.FC<{tk: Tok; t: number; sc: number; p: PoliceMots; reduit: number; curseur: boolean; dernier: boolean; debutBloc: number}> = ({tk, t, sc, p, reduit, curseur, dernier, debutBloc}) => {
  const t0 = debutMot(tk, debutBloc);
  const marge = dernier ? 0 : 0.42 * TAILLE.s * sc;
  const clignote = Math.floor(t * 2.2) % 2 === 0;
  const car = curseur ? <span style={{fontFamily: 'JB', fontWeight: 400, fontSize: TAILLE.s * sc, color: clignote ? '#D4AF37' : 'transparent', marginLeft: 4, textShadow: OMBRE_TEXTE}}>_</span> : null;
  if (tk.k === 's') {
    // terminal : il sort d'un flou qui se dissipe en montant à peine
    const e = eOut(prog(t, t0, 0.3));
    return (
      <span style={{display: 'inline-block', marginRight: marge, whiteSpace: 'nowrap', fontFamily: 'JB', fontWeight: 400, fontSize: TAILLE.s * sc, lineHeight: 1.2, color: TERMINAL, textShadow: OMBRE_TEXTE,
        opacity: e, transform: `translateY(${(1 - e) * 10}px)`, filter: e < 0.99 ? `blur(${(1 - e) * 8}px)` : undefined}}>
        {tk.pre + tk.core + tk.suf}{car}
      </span>
    );
  }
  const taille = TAILLE[tk.k] * sc * lerp(1, REDUIT, reduit);
  const ponct = (s: string) => (s ? <span style={{fontFamily: 'JB', fontWeight: 400, fontSize: TAILLE.s * sc, color: TERMINAL, textShadow: OMBRE_TEXTE, opacity: prog(t, t0, 0.2)}}>{s}</span> : null);
  if (tk.k === 'x') {
    // la cartouche : un cadre gravé (double filet doré) qui se trace, le chiffre en lettres qui tombent
    const c = eInOut(prog(t, t0, 0.32));
    return (
      <span style={{display: 'inline-flex', alignItems: 'baseline', marginRight: marge, whiteSpace: 'nowrap'}}>
        {ponct(tk.pre)}
        <span style={{position: 'relative', display: 'inline-block', padding: `0 ${0.18 * taille}px`, margin: '0 4px'}}>
          <span style={{position: 'absolute', inset: '6% 0 4% 0', border: '1.5px solid rgba(212,175,55,0.95)', borderRadius: 6, clipPath: `inset(0 ${100 - 100 * c}% 0 0)`, boxShadow: 'inset 0 0 0 3px rgba(5,5,5,0.9), inset 0 0 0 4px rgba(212,175,55,0.45), 0 3px 10px rgba(0,0,0,0.4)'}} />
          <MotCle texte={tk.core} t={t} t0={t0 + 0.06} taille={taille} p={p} cri={false} />
        </span>
        {ponct(tk.suf)}{car}
      </span>
    );
  }
  return (
    <span style={{display: 'inline-flex', alignItems: 'baseline', marginRight: marge, whiteSpace: 'nowrap'}}>
      {ponct(tk.pre)}
      <MotCle texte={tk.core} t={t} t0={t0} taille={taille} p={p} cri={tk.k === 'h'} />
      {ponct(tk.suf)}{car}
    </span>
  );
};

export const SousTitresPremium: React.FC<{blocs: Blocs; t: number; duree: number; police?: PoliceMots}> = ({blocs, t, duree, police: p = 'JB'}) => {
  const fen = fenetresBlocs(blocs, duree);
  return (
    <>
      {blocs.map((b, k) => {
        const {s, e: fin} = fen[k];
        if (t < s - 0.01 || t > fin) return null;
        const xo = eInOut(prog(t, fin - 0.25, 0.25)); // la sortie : le bloc monte, s'efface et se floute
        const toks = b.flat();
        let dernierVisible = -1;
        toks.forEach((tk, i) => { if (t >= debutMot(tk, s)) dernierVisible = i; });
        // un seul gros mot clé à la fois : chaque mot clé redescend quand le suivant (du même bloc) apparaît
        const debutsCles = toks.map((tk) => (cle(tk) ? debutMot(tk, s) : null));
        const reduitDe = (i: number) => {
          for (let j = i + 1; j < toks.length; j++) if (debutsCles[j] !== null) return eInOut(prog(t, debutsCles[j]! - 0.02, 0.22));
          return 0;
        };
        let gi = 0;
        return (
          <div key={k} style={{position: 'absolute', top: ZONE.soustitresHaut, left: ZONE.soustitresGauche, width: ZONE.soustitresLargeur, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
            opacity: 1 - xo, transform: `translateY(${-xo * 20}px)`, filter: xo > 0.01 ? `blur(${xo * 5}px)` : undefined}}>
            {b.map((ligne, li) => {
              const idx0 = gi;
              const larg = ligne.reduce((a, tk, si) => {
                const i = idx0 + si;
                const w = cle(tk) ? tk.core.length * largeurLettre(p) * 1.035 * TAILLE[tk.k] * lerp(1, REDUIT, reduitDe(i)) + (tk.pre + tk.suf).length * 0.6 * TAILLE.s + (tk.k === 'x' ? 0.36 * TAILLE.x : 0)
                  : (tk.pre + tk.core + tk.suf).length * 0.6 * TAILLE.s;
                return a + w + 21;
              }, 30);
              const sc = Math.min(1, (ZONE.soustitresLargeur - 20) / larg); // si la ligne est trop longue, on la rétrécit
              return (
                <div key={li} style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', whiteSpace: 'nowrap'}}>
                  {li === 0 ? <span style={{fontFamily: 'JB', fontWeight: 400, fontSize: TAILLE.s * sc, color: '#D4AF37', marginRight: 0.42 * TAILLE.s * sc, opacity: prog(t, s, 0.2), textShadow: OMBRE_TEXTE}}>&gt;</span> : null}
                  {ligne.map((tk, si) => {
                    const i = gi++;
                    return <Mot key={si} tk={tk} t={t} sc={sc} p={p} reduit={cle(tk) ? reduitDe(i) : 0} curseur={i === dernierVisible && xo < 0.01} dernier={si === ligne.length - 1} debutBloc={s} />;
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
