// ═══════════════════════════════════════════════════════════════════════════
//  VIDÉO D'EXEMPLE : « 3 habitudes pour arrêter de procrastiner »
//
//  Comment ce fichier est organisé (le même plan pour toutes tes vidéos) :
//   1. les ANCRES  : chaque mot important de la voix devient un « top départ » (Q.MOT)
//   2. le MONDE    : un décor par idée, posés côte à côte (x = 0, 3600, 7600…)
//   3. la CAMÉRA   : la liste des mouvements, chacun calé sur une ancre
//   4. les SCÈNES  : ce qu'il y a dans chaque décor, et quand ça apparaît
//   5. les IMPACTS : flashs, voiles, secousses
//   6. la VIDÉO    : on assemble tout dans le Cadre
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {C, GRIS, ROUGE, SQUAD} from '../../theme';
import {Cadre, Flash, Secousse} from '../../engine/Cadre';
import {CamState, creerCamera, P, Seg} from '../../engine/camera';
import {bosse, EASE_MOVE, EASE_WHIP, eInOut, eOut, lerp, pop, prog, win} from '../../engine/maths';
import {creerAncres, dureeVideo} from '../../engine/mots';
import {Symbole} from '../../engine/Symbole';
import {Voile} from '../../engine/Lumiere';
import {fx} from '../../engine/fid';
import {BigNum, Digital, GoldTag, Lab, Stamp} from '../../components/texte';
import {Burst, Confetti, Ring, SpeedLines} from '../../components/impacts';
import {FillFig, PoseFig, PZ, RunFig} from '../../components/personnages';
import {PaperPlane} from '../../components/objets';
import {BigClock, DayCounter} from '../../components/temps';
import {DropGauge} from '../../components/donnees';
import {CmtBubble, Panel, SubBtn, TarotCard} from '../../components/social';
import {RedX} from '../../components/enquete';
import {BLOCS} from './mots';

// ── 1. LES ANCRES ────────────────────────────────────────────────────────────
// a(n° du bloc, 'mot') : le moment où ce mot est prononcé. Les blocs sont numérotés à partir de 0, dans l'ordre de blocs.txt.
const a = creerAncres(BLOCS);
export const DUREE = dureeVideo(BLOCS);
const Q = {
  DEMAIN: a(0, 'demain'), DEMAIN2: a(1, 'demain'), ENCORE: a(1, 'encore'),
  VOILA: a(2, 'voila'), TROIS: a(2, '3'), PROCRA: a(2, 'procrastiner'), TROISIEME: a(3, '3e'), CHANGE: a(3, 'change'),
  H1: a(4, 'habitude'), REGLE: a(4, 'regle'), MIN2: a(4, '2minutes'), SI: a(5, 'si'), MAINTENANT: a(5, 'maintenant'), PASTOUT: a(6, 'pas'), SOIR: a(6, 'soir'),
  H2: a(7, 'habitude'), DISTRACTIONS: a(7, 'distractions'), TEL: a(8, 'telephone'), PIECE: a(8, 'piece'), TABLE: a(8, 'table'), YEUX: a(9, 'yeux'), CERVEAU: a(9, 'cerveau'),
  NOTIF: a(10, 'notification'), MIN20: a(10, '20minutes'),
  H3: a(11, 'habitude'), PETIT: a(11, 'petit'), HEURE: a(12, 'heure'), MIN5: a(12, '5minutes'), DEMARRER: a(13, 'demarrer'), CONTINUER: a(13, 'continuer'), LANCE: a(14, 'lance'), SEUL: a(14, 'seul'),
  FAIS: a(15, 'fais'), JOURS7: a(15, '7jours'), AVANCER: a(16, 'avancer'), ENTIER: a(16, 'entier'),
  DIFF: a(17, 'difference'), REUSSISSENT: a(17, 'reussissent'), AUTRES: a(17, 'autres'), COMMENCENT: a(18, 'commencent'),
  ALORS: a(19, 'alors'), QUOI: a(19, 'quoi'), ABONNE: a(20, 'abonnetoi'), ENVOIE: a(20, 'envoie'), POTE: a(20, 'pote'),
};

// ── 2. LE MONDE : un décor par idée ─────────────────────────────────────────
const ZH = 0;      // le hook : la pièce, « DEMAIN »
const ZB = 3600;   // les 3 habitudes (3 cartes)
const ZC = 7600;   // habitude 1 : la règle des 2 minutes (l'horloge)
const ZD = 11600;  // habitude 2 : les distractions (les notifications, le téléphone, la jauge FOCUS)
const ZE = 15800;  // habitude 3 : commence petit (5 minutes, démarrer, lancé)
const ZF = 20400;  // 7 jours (le compteur, la jauge PROGRÈS)
const ZG = 25000;  // la différence : ils COMMENCENT
const ZJ = 29600;  // la fin : abonne-toi, envoie à ton pote
const SOL = -300;  // le sol (les pieds des personnages)

// ── 3. LA CAMÉRA : un mouvement par idée, calé sur les mots ─────────────────
// EASE_WHIP = fouet (changement de décor) · EASE_MOVE = mouvement doux · un coup de zoom de 0,14 s sur les mots forts
const SEGS: Seg[] = [
  {s: Q.DEMAIN - 0.05, d: 0.14, e: EASE_WHIP, to: P(ZH, -760, 1.12), drift: 0},
  {s: Q.DEMAIN + 0.3, d: 0.5, e: EASE_MOVE, to: P(ZH, -720, 0.95), drift: 0.02},
  {s: Q.VOILA - 0.3, d: 0.42, e: EASE_WHIP, to: P(ZB, -700, 1.0), drift: 0.02},
  {s: Q.TROIS - 0.05, d: 0.14, e: EASE_WHIP, to: P(ZB, -720, 1.06), drift: 0},
  {s: Q.TROIS + 0.3, d: 0.4, e: EASE_MOVE, to: P(ZB, -700, 1.0), drift: 0.02},
  {s: Q.H1 - 0.3, d: 0.42, e: EASE_WHIP, to: P(ZC, -700, 1.0), drift: 0.02},
  {s: Q.MAINTENANT - 0.05, d: 0.14, e: EASE_WHIP, to: P(ZC, -680, 1.08), drift: 0},
  {s: Q.MAINTENANT + 0.3, d: 0.4, e: EASE_MOVE, to: P(ZC, -700, 1.0), drift: 0.02},
  {s: Q.H2 - 0.3, d: 0.42, e: EASE_WHIP, to: P(ZD, -700, 1.0), drift: 0.02},
  {s: Q.DISTRACTIONS - 0.05, d: 0.14, e: EASE_WHIP, to: P(ZD, -720, 1.06), drift: 0},
  {s: Q.DISTRACTIONS + 0.3, d: 0.4, e: EASE_MOVE, to: P(ZD, -700, 1.0), drift: 0.02},
  {s: Q.H3 - 0.3, d: 0.42, e: EASE_WHIP, to: P(ZE, -700, 1.0), drift: 0.02},
  {s: Q.LANCE - 0.2, d: 0.6, e: EASE_MOVE, to: P(ZE + 250, -680, 0.95), drift: 0.02},
  {s: Q.FAIS - 0.3, d: 0.42, e: EASE_WHIP, to: P(ZF, -700, 1.0), drift: 0.02},
  {s: Q.ENTIER - 0.05, d: 0.14, e: EASE_WHIP, to: P(ZF, -720, 1.07), drift: 0},
  {s: Q.ENTIER + 0.3, d: 0.4, e: EASE_MOVE, to: P(ZF, -700, 1.0), drift: 0.02},
  {s: Q.DIFF - 0.3, d: 0.42, e: EASE_WHIP, to: P(ZG, -680, 0.95), drift: 0.02},
  {s: Q.COMMENCENT - 0.05, d: 0.14, e: EASE_WHIP, to: P(ZG, -700, 1.04), drift: 0},
  {s: Q.ALORS - 0.3, d: 0.42, e: EASE_WHIP, to: P(ZJ, -760, 1.0), drift: 0.02},
  {s: Q.ABONNE - 0.2, d: 0.5, e: EASE_MOVE, to: P(ZJ, -700, 0.95), drift: 0.01},
];
const camera = creerCamera({x: ZH, y: -760, z: 1.0}, SEGS, DUREE);

// ── 4. LES SCÈNES ───────────────────────────────────────────────────────────
// Un élément « maison » (dessiné ici, pas dans la bibliothèque) : un téléphone tout simple.
const Telephone: React.FC<{x: number; y: number; s: number; vibre: number; t: number}> = ({x, y, s, vibre, t}) =>
  s > 0.01 ? (
    <g transform={`translate(${x + Math.sin(t * 60) * 6 * vibre} ${y}) scale(${s})`} filter={fx('glowS')}>
      <rect x={-110} y={-200} width={220} height={400} rx={34} fill="#0B0B0B" stroke="#DADADA" strokeWidth={8} />
      <rect x={-90} y={-160} width={180} height={300} rx={10} fill="#141414" />
      <circle cx={0} cy={172} r={12} fill="#DADADA" />
    </g>
  ) : null;

// HOOK : la pièce d'or, de plus en plus terne ; « DEMAIN » tamponné dessus (et encore, et encore)
const SceneHook: React.FC<{t: number}> = ({t}) => {
  if (t > Q.VOILA + 0.3) return null;
  const terne = 0.55 * prog(t, Q.DEMAIN, 1.2) + 0.25 * prog(t, Q.ENCORE, 0.6);
  const tampons: [number, number, number, number][] = [[Q.DEMAIN, 0, -620, -10], [Q.DEMAIN2, -230, -470, 8], [Q.ENCORE, 220, -380, -14]];
  return (
    <g>
      <Symbole t={t} x={ZH} y={-760} taille={0.8} eteint={terne} lum={1 + bosse(t, 0.4, 0.3, 0.3)} reflets={[[0.15, 0.5]]} />
      {tampons.map(([t0, dx, y, rot], i) =>
        t > t0 - 0.06 ? <Stamp key={i} x={ZH + dx} y={y} txt="DEMAIN" s={(1 + 2 * (1 - eOut(prog(t, t0 - 0.06, 0.16)))) * (i === 0 ? 1 : 0.7)} col={ROUGE} rot={rot} size={84} /> : null,
      )}
    </g>
  );
};

// LES 3 HABITUDES : un gros « 3 », trois cartes ; « la 3e change tout » : la 3e s'allume
const SceneTrois: React.FC<{t: number}> = ({t}) => {
  if (t < Q.VOILA - 0.6 || t > Q.H1 + 0.3) return null;
  return (
    <g>
      <BigNum x={ZB} y={-790} t="3" s={1.6 * pop(t, Q.TROIS - 0.05, 0.35)} />
      {[0, 1, 2].map((i) => (
        <TarotCard key={i} x={ZB - 300 + i * 300} y={-440} s={0.72 * pop(t, Q.PROCRA - 0.3 + 0.1 * i, 0.35)} flip={i === 2 ? lerp(-1, 1, eInOut(prog(t, Q.CHANGE - 0.1, 0.3))) : -1} lines={['TOUT', 'CHANGE']} hi={i === 2 ? win(t, Q.TROISIEME - 0.1, Q.H1, 0.2, 0.2) : 0} t={t} />
      ))}
      {t > Q.PROCRA - 0.1 ? <GoldTag x={ZB} y={-180} t="ANTI-PROCRASTINATION" size={34} s={pop(t, Q.PROCRA, 0.3)} white /> : null}
    </g>
  );
};

// HABITUDE 1 : l'horloge fait 2 minutes (en rouge) ; « MAINTENANT » ; « pas tout à l'heure, pas ce soir » (horaires barrés)
const SceneUn: React.FC<{t: number}> = ({t}) => {
  if (t < Q.H1 - 0.6 || t > Q.H2 + 0.3) return null;
  const mins = 120 * eInOut(prog(t, Q.MIN2 - 0.2, 0.8)) / 60; // 2 minutes = 2 « minutes » d'aiguille
  const R = 230, ang = (mins / 60) * Math.PI * 2;
  const quart = `M${ZC} -720 L${ZC} ${-720 - R * 0.86} A${R * 0.86} ${R * 0.86} 0 0 1 ${ZC + Math.sin(ang) * R * 0.86} ${-720 - Math.cos(ang) * R * 0.86} Z`;
  const fin = 1 - prog(t, Q.PASTOUT - 0.15, 0.25);
  return (
    <g>
      <GoldTag x={ZC} y={-1060} t="HABITUDE 1" size={40} s={pop(t, Q.H1 - 0.1, 0.35)} />
      <g opacity={fin}>
        <BigClock x={ZC} y={-720} r={R * pop(t, Q.H1, 0.4)} mins={mins} />
        {mins > 0.02 ? <path d={quart} fill={ROUGE} opacity={0.3} /> : null}
        {t > Q.MIN2 ? <Lab x={ZC} y={-420} t="2 MINUTES" size={48} w={800} fill={C.goldHi} font="SG" op={prog(t, Q.MIN2, 0.3)} /> : null}
      </g>
      {t > Q.MAINTENANT - 0.06 ? <Stamp x={ZC} y={-560} txt="MAINTENANT" s={(1 + 2 * (1 - eOut(prog(t, Q.MAINTENANT - 0.06, 0.16)))) * fin} col={C.goldHi} rot={-8} size={70} fillBg /> : null}
      <Digital x={ZC} y={-840} s={0.95 * pop(t, Q.PASTOUT - 0.1, 0.35)} txt="18:00" col={GRIS} strike={prog(t, Q.PASTOUT + 0.3, 0.3)} />
      <Digital x={ZC} y={-560} s={0.95 * pop(t, Q.SOIR - 0.2, 0.35)} txt="22:00" col={GRIS} strike={prog(t, Q.SOIR + 0.1, 0.3)} />
    </g>
  );
};

// HABITUDE 2 : les notifications s'empilent ; « DISTRACTIONS » : grosse croix ; le téléphone part dans une autre pièce ; la jauge FOCUS se vide
const NOTIFS = ['Nouveau message', '3 likes', 'Story de Léa', 'Promo -50 %', 'Mise à jour', 'Groupe : 12 messages'];
const SceneDeux: React.FC<{t: number}> = ({t}) => {
  if (t < Q.H2 - 0.6 || t > Q.H3 + 0.3) return null;
  const panneau = pop(t, Q.H2 - 0.2, 0.35) * (1 - prog(t, Q.TEL - 0.2, 0.25));
  const tel = pop(t, Q.TEL - 0.15, 0.35) * (1 - prog(t, Q.NOTIF - 0.3, 0.25));
  const part = eInOut(prog(t, Q.PIECE - 0.1, 0.6));
  const focus = lerp(0.92, 0.18, eOut(prog(t, Q.MIN20 - 0.2, 0.7)));
  return (
    <g>
      <GoldTag x={ZD} y={-1060} t="HABITUDE 2" size={40} s={pop(t, Q.H2 - 0.1, 0.35)} />
      <Panel x={ZD} y={-700} w={640} h={560} title="NOTIFICATIONS" s={panneau} col="#DADADA">
        {NOTIFS.map((n, i) => <CmtBubble key={i} x={0} y={-190 + i * 80} s={0.8 * pop(t, Q.H2 + 0.15 * i, 0.25)} txt={n} col={SQUAD[i % 4]} />)}
      </Panel>
      {panneau > 0.01 ? <RedX x={ZD} y={-700} s={0.9 * pop(t, Q.DISTRACTIONS - 0.03, 0.25) * panneau} glow={0.6} /> : null}
      {/* le téléphone file vers « une autre pièce » (une porte à droite) */}
      {tel > 0.01 ? (
        <g>
          <rect x={ZD + 250} y={-960} width={140} height={480} rx={8} fill="none" stroke={C.gold} strokeWidth={5} opacity={tel} />
          <Lab x={ZD + 320} y={-985} t="AUTRE PIÈCE" size={24} w={800} fill={C.gold} op={tel} />
          <Telephone x={lerp(ZD - 120, ZD + 320, part)} y={-720} s={0.85 * tel * (1 - 0.6 * part)} vibre={1 - part} t={t} />
          {t > Q.TABLE - 0.06 ? <Stamp x={ZD - 120} y={-420} txt="PAS SUR LA TABLE" s={pop(t, Q.TABLE - 0.05, 0.3)} col={ROUGE} rot={-6} size={40} /> : null}
          {t > Q.YEUX - 0.1 ? <GoldTag x={ZD - 120} y={-300} t="LOIN DES YEUX" size={32} s={pop(t, Q.YEUX - 0.05, 0.3)} white /> : null}
          {t > Q.CERVEAU - 0.1 ? <GoldTag x={ZD - 120} y={-220} t="LOIN DU CERVEAU" size={32} s={pop(t, Q.CERVEAU - 0.05, 0.3)} /> : null}
        </g>
      ) : null}
      {t > Q.NOTIF - 0.4 ? <DropGauge x={ZD} y={-640} s={1.1 * pop(t, Q.NOTIF - 0.25, 0.35)} v={focus} t={t} label="FOCUS" /> : null}
      {t > Q.MIN20 - 0.05 ? <Stamp x={ZD} y={-330} txt="-20 MIN" s={pop(t, Q.MIN20 - 0.03, 0.3)} col={ROUGE} rot={-6} size={52} /> : null}
    </g>
  );
};

// HABITUDE 3 : pas une heure (le cadran gris barré), 5 minutes (en or) ; démarrer, c'est dur ; une fois lancé, il court tout seul
const SceneTroisieme: React.FC<{t: number}> = ({t}) => {
  if (t < Q.H3 - 0.6 || t > Q.FAIS + 0.3) return null;
  const horloge = pop(t, Q.H3, 0.35) * (1 - prog(t, Q.DEMARRER - 0.4, 0.3));
  const R = 220, ang = (5 / 60) * Math.PI * 2 * eInOut(prog(t, Q.MIN5 - 0.1, 0.5));
  const cinq = `M${ZE} -720 L${ZE} ${-720 - R * 0.86} A${R * 0.86} ${R * 0.86} 0 0 1 ${ZE + Math.sin(ang) * R * 0.86} ${-720 - Math.cos(ang) * R * 0.86} Z`;
  const coureur = pop(t, Q.DEMARRER - 0.3, 0.35);
  const vitesse = prog(t, Q.LANCE - 0.1, 0.5);
  const x = ZE - 200 + 520 * Math.pow(prog(t, Q.LANCE - 0.1, 2.2), 1.3);
  return (
    <g>
      <GoldTag x={ZE} y={-1060} t="HABITUDE 3 : COMMENCE PETIT" size={36} s={pop(t, Q.H3 - 0.1, 0.35)} />
      <g opacity={horloge}>
        <BigClock x={ZE} y={-720} r={R * horloge} mins={0} />
        {t > Q.HEURE - 0.1 && t < Q.MIN5 ? <circle cx={ZE} cy={-720} r={R * 0.86} fill={GRIS} opacity={0.35} /> : null}
        {t > Q.HEURE ? <Lab x={ZE - 300} y={-930} t="1 HEURE" size={40} w={800} fill={GRIS} op={1 - prog(t, Q.MIN5, 0.2)} /> : null}
        {ang > 0.01 ? <path d={cinq} fill={C.goldHi} opacity={0.5} /> : null}
        {t > Q.MIN5 ? <Lab x={ZE} y={-420} t="5 MINUTES" size={52} w={800} fill={C.goldHi} font="SG" op={prog(t, Q.MIN5, 0.3)} /> : null}
      </g>
      <path d={`M${ZE - 700} ${SOL} H${ZE + 1100}`} stroke="#3A3A3A" strokeWidth={4} opacity={coureur} />
      {coureur > 0.01 ? <RunFig x={x} y={SOL} s={1.3 * coureur} ph={t * (2 + 10 * vitesse)} run={0.25 + 0.75 * vitesse} fill={vitesse > 0.5 ? C.goldHi : C.fg} /> : null}
      <SpeedLines t={t} x={x} y={SOL - 120} on={vitesse} />
      {t > Q.DEMARRER - 0.06 && t < Q.LANCE ? <Stamp x={ZE} y={-780} txt="DÉMARRER = LE PLUS DUR" s={pop(t, Q.DEMARRER - 0.03, 0.3)} col={ROUGE} rot={-6} size={38} /> : null}
      {t > Q.SEUL - 0.1 ? <GoldTag x={ZE + 250} y={-600} t="TOUT SEUL" size={40} s={pop(t, Q.SEUL - 0.05, 0.3)} /> : null}
    </g>
  );
};

// 7 JOURS : le compteur défile ; « un mois ENTIER » : la jauge PROGRÈS déborde, confettis
const SceneSemaine: React.FC<{t: number}> = ({t}) => {
  if (t < Q.FAIS - 0.6 || t > Q.DIFF + 0.3) return null;
  const jour = 1 + 6 * prog(t, Q.FAIS, Q.JOURS7 + 0.3 - Q.FAIS);
  return (
    <g>
      <DayCounter x={ZF} y={-980} s={0.9 * pop(t, Q.FAIS - 0.2, 0.35)} day={jour} titre="TA SEMAINE" max={7} />
      <DropGauge x={ZF} y={-500} s={1.05 * pop(t, Q.AVANCER - 0.3, 0.35)} v={lerp(0.1, 1, eOut(prog(t, Q.AVANCER, Q.ENTIER - Q.AVANCER)))} t={t} label="PROGRÈS" hot={prog(t, Q.ENTIER, 0.2)} />
      <Confetti t={t} t0={Q.ENTIER} x={ZF} y={-700} n={48} />
      {t > Q.ENTIER - 0.05 ? <Stamp x={ZF} y={-500} txt="> 1 MOIS" s={pop(t, Q.ENTIER - 0.03, 0.3)} col={C.goldHi} rot={-6} size={52} fillBg /> : null}
    </g>
  );
};

// LA DIFFÉRENCE : les autres, assis et gris ; eux, debout et dorés ; « ils COMMENCENT » : il part en courant
const SceneDifference: React.FC<{t: number}> = ({t}) => {
  if (t < Q.DIFF - 0.6 || t > Q.ALORS + 0.3) return null;
  const part = prog(t, Q.COMMENCENT, 1.4);
  const sol = -420; // ici, le sol est plus haut : les personnages restent au centre de l'écran
  return (
    <g>
      <path d={`M${ZG - 700} ${sol} H${ZG + 1000}`} stroke="#3A3A3A" strokeWidth={4} />
      {[0, 1, 2].map((i) => <PoseFig key={i} x={ZG - 420 + i * 130} y={sol} s={0.9 * pop(t, Q.AUTRES - 0.3 + 0.08 * i, 0.35)} pose={PZ.sitIdle} fill={GRIS} glow="none" id={`as${i}`} />)}
      {t > Q.AUTRES - 0.2 ? <Lab x={ZG - 290} y={sol + 60} t="LES AUTRES" size={30} w={800} fill={GRIS} op={prog(t, Q.AUTRES - 0.2, 0.3)} /> : null}
      {part < 0.01 ? (
        <FillFig id="eux" x={ZG + 300} y={sol} s={1.2 * pop(t, Q.REUSSISSENT - 0.2, 0.35)} ph={0} run={0} fill={1} />
      ) : (
        <RunFig x={ZG + 300 + 700 * Math.pow(part, 1.5)} y={sol} s={1.2} ph={t * 12} run={1} fill={C.goldHi} />
      )}
      {t > Q.REUSSISSENT - 0.1 ? <Lab x={ZG + 300} y={sol + 60} t="EUX" size={30} w={800} fill={C.goldHi} op={prog(t, Q.REUSSISSENT, 0.3) * (1 - part)} /> : null}
      {t > Q.COMMENCENT - 0.06 ? <Stamp x={ZG} y={-940} txt="ILS COMMENCENT" s={1 + 2 * (1 - eOut(prog(t, Q.COMMENCENT - 0.06, 0.16)))} col={C.goldHi} rot={-6} size={64} fillBg /> : null}
    </g>
  );
};

// LA FIN : la pièce d'or brille au maximum ; abonne-toi ; l'avion en papier vers ton pote
const SceneFin: React.FC<{t: number}> = ({t}) => {
  if (t < Q.ALORS - 0.6) return null;
  const avion = prog(t, Q.ENVOIE - 0.05, Q.POTE + 0.3 - (Q.ENVOIE - 0.05));
  return (
    <g>
      <Symbole t={t} x={ZJ} y={-820} taille={0.7 * pop(t, Q.ALORS - 0.2, 0.4)} lum={1 + 0.5 * prog(t, Q.ALORS, 1) + bosse(t, Q.QUOI + 0.05, 0.5, 0.25)} reflets={[[Q.QUOI, 0.5], [Q.POTE, 0.5]]} />
      <SubBtn x={ZJ - 50} y={-440} s={0.95 * pop(t, Q.ABONNE - 0.15, 0.35)} t={t} ring={win(t, Q.ABONNE, Q.ENVOIE, 0.1, 0.3)} done={prog(t, Q.ENVOIE, 0.2)} />
      {avion > 0 && avion < 1 ? <PaperPlane x={lerp(ZJ - 300, ZJ + 260, avion)} y={-260 - 140 * Math.sin(Math.PI * avion)} s={0.9} rot={lerp(-20, 15, avion)} /> : null}
      {t > Q.POTE - 0.2 ? (
        <g opacity={pop(t, Q.POTE - 0.15, 0.3)}>
          <circle cx={ZJ + 300} cy={-250} r={52} fill="#0B0B0B" stroke={SQUAD[1]} strokeWidth={6} filter={fx('glowS')} />
          <circle cx={ZJ + 300} cy={-266} r={16} fill={SQUAD[1]} />
          <path d={`M${ZJ + 274} -236 Q${ZJ + 300} -212 ${ZJ + 326} -236`} fill="none" stroke={SQUAD[1]} strokeWidth={6} />
          <Lab x={ZJ + 300} y={-160} t="TON POTE" size={26} w={800} fill={SQUAD[1]} />
        </g>
      ) : null}
    </g>
  );
};

// toutes les scènes, plus les anneaux et éclats (la « ponctuation » des mots forts)
const Scene = (t: number, _cam: CamState) => (
  <g>
    <SceneHook t={t} />
    <SceneTrois t={t} />
    <SceneUn t={t} />
    <SceneDeux t={t} />
    <SceneTroisieme t={t} />
    <SceneSemaine t={t} />
    <SceneDifference t={t} />
    <SceneFin t={t} />
    <Ring t={t} t0={Q.DEMAIN - 0.02} x={ZH} y={-620} r0={100} r1={1300} d={1.0} color={ROUGE} w={12} />
    <Burst t={t} t0={Q.DEMAIN - 0.02} x={ZH} y={-620} r={280} n={20} color={ROUGE} />
    <Ring t={t} t0={Q.TROIS} x={ZB} y={-790} r0={120} r1={900} color={C.goldHi} w={9} />
    <Ring t={t} t0={Q.TROISIEME} x={ZB + 300} y={-440} r0={80} r1={600} color={C.goldHi} w={7} />
    <Ring t={t} t0={Q.MAINTENANT - 0.02} x={ZC} y={-560} r0={120} r1={1300} d={1.0} color={C.goldHi} w={12} />
    <Burst t={t} t0={Q.MAINTENANT - 0.02} x={ZC} y={-560} r={320} n={22} color={C.goldHi} />
    <Ring t={t} t0={Q.DISTRACTIONS} x={ZD} y={-700} r0={120} r1={1000} color={ROUGE} w={10} />
    <Ring t={t} t0={Q.MIN20} x={ZD} y={-330} r0={60} r1={600} color={ROUGE} w={7} />
    <Ring t={t} t0={Q.MIN5} x={ZE} y={-720} r0={120} r1={800} color={C.goldHi} w={8} />
    <Ring t={t} t0={Q.ENTIER - 0.02} x={ZF} y={-700} r0={120} r1={1300} d={1.0} color={C.goldHi} w={12} />
    <Burst t={t} t0={Q.ENTIER - 0.02} x={ZF} y={-700} r={320} n={22} color={C.goldHi} />
    <Ring t={t} t0={Q.COMMENCENT - 0.02} x={ZG} y={-940} r0={150} r1={1400} d={1.1} color={C.goldHi} w={12} />
    <Burst t={t} t0={Q.COMMENCENT - 0.02} x={ZG} y={-940} r={340} n={24} color={C.goldHi} />
    <Ring t={t} t0={Q.QUOI} x={ZJ} y={-820} r0={140} r1={1000} color={C.goldHi} w={9} />
    <Ring t={t} t0={Q.ABONNE} x={ZJ - 50} y={-440} r0={80} r1={700} color="#FE2C55" w={7} />
  </g>
);

// ── 5. LES IMPACTS ──────────────────────────────────────────────────────────
const FLASHS: Flash[] = [
  {t0: Q.DEMAIN - 0.03, x: ZH, y: -620, force: 0.45},
  {t0: Q.MAINTENANT - 0.03, x: ZC, y: -560, force: 0.5},
  {t0: Q.ENTIER - 0.03, x: ZF, y: -700, force: 0.45, rayon: 1000},
  {t0: Q.COMMENCENT - 0.03, x: ZG, y: -940, force: 0.55, rayon: 1100},
  {t0: Q.QUOI, x: ZJ, y: -820, force: 0.35},
];
const VOILES: Voile[] = [
  {t0: Q.DEMAIN, couleur: 'rouge', force: 0.35},
  {t0: Q.MAINTENANT, couleur: 'or', force: 0.4},
  {t0: Q.COMMENCENT, couleur: 'or', force: 0.45},
];
const SECOUSSES: Secousse[] = [
  [Q.DEMAIN, 15], [Q.DEMAIN2, 6], [Q.ENCORE, 6], [Q.TROIS, 9], [Q.MAINTENANT, 13], [Q.PASTOUT, 4], [Q.SOIR, 4], [Q.DISTRACTIONS, 11],
  [Q.TABLE, 5], [Q.MIN20, 7], [Q.MIN5, 6], [Q.DEMARRER, 7], [Q.ENTIER, 12], [Q.COMMENCENT, 14], [Q.QUOI, 6], [Q.ABONNE, 4],
];

// ── 6. LA VIDÉO ─────────────────────────────────────────────────────────────
export const VideoExemple: React.FC = () => (
  <Cadre
    blocs={BLOCS}
    duree={DUREE}
    camera={camera}
    scene={Scene}
    flashs={FLASHS}
    voiles={VOILES}
    secousses={SECOUSSES}
    nom="exemple"
    hud={{serie: 'ANTI-PROCRASTINATION', etiquette: '3 HABITUDES', bosses: [Q.TROIS, Q.H1, Q.H2, Q.H3]}}
  />
);
