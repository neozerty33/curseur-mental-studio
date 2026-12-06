// ═══════════════════════════════════════════════════════════════════════════
//  LE CATALOGUE : tous les composants de la bibliothèque, l'un après l'autre (2,5 s chacun),
//  avec leur nom. Ouvre « catalogue » dans le Studio pour les voir bouger et choisir les tiens.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FPS, GRIS, ROUGE, SQUAD} from '../../theme';
import {Defs} from '../../engine/Defs';
import {setFID} from '../../engine/fid';
import {Fond} from '../../engine/Fond';
import {eInOut, eOut, lerp, pop, prog} from '../../engine/maths';
import {usePolices} from '../../engine/polices';
import {Symbole} from '../../engine/Symbole';
import {BigNum, Digital, GoldTag, Lab, Stamp, TermBubble} from '../../components/texte';
import {Burst, CoinRain, Confetti, Heart, Moon, Ring, SpeedLines} from '../../components/impacts';
import {Beanie, CapBack, CaptainHat, FillFig, Headset, Helmet, Me, PoseFig, PZ, RunFig, Spikes, TwinTails} from '../../components/personnages';
import {Flames, GiftBox, MiniChest, NeonChest, Pad, PadBoom, PaperPlane, Trophy} from '../../components/objets';
import {AlarmClockM, BigClock, Calendar, DayCounter, PlanCard} from '../../components/temps';
import {BarChart, DropGauge, Gauge, SlotMachine} from '../../components/donnees';
import {CmtBubble, CommentBox, Panel, ShareIcon, SubBtn, TarotCard} from '../../components/social';
import {Loupe, RedX, TrailerScreen} from '../../components/enquete';

const X = 540, Y = 1000; // le centre de la vitrine
type Fiche = {nom: string; rendu: (t: number) => React.ReactNode};
export const FICHES: Fiche[] = [
  {nom: 'Symbole (pièce d\'or)', rendu: (t) => <Symbole t={t} x={X} y={Y} taille={0.9} reflets={[[0.6, 0.6]]} lum={1 + 0.4 * Math.exp(-Math.pow((t - 1.2) / 0.2, 2))} />},
  {nom: 'Symbole éteint → allumé', rendu: (t) => <Symbole t={t} x={X} y={Y} taille={0.9} eteint={1 - prog(t, 0.8, 0.6)} lum={1 + 0.5 * prog(t, 1.2, 0.5)} />},
  {nom: 'Lab (texte simple)', rendu: () => <Lab x={X} y={Y} t="TEXTE EN MONO" size={64} w={800} fill={C.goldHi} />},
  {nom: 'GoldTag (étiquette dorée)', rendu: (t) => <GoldTag x={X} y={Y} t="ÉTIQUETTE DORÉE" size={56} s={pop(t, 0.2, 0.4)} glow={0.5} />},
  {nom: 'Stamp (tampon qui s\'écrase)', rendu: (t) => <Stamp x={X} y={Y} txt="OFFICIEL" s={t > 0.4 ? 1 + 2 * (1 - eOut(prog(t, 0.4, 0.16))) : 0} col={ROUGE} rot={-10} size={96} />},
  {nom: 'BigNum (gros chiffre)', rendu: (t) => <BigNum x={X} y={Y} t="×15" s={1.6 * pop(t, 0.3, 0.4)} />},
  {nom: 'Digital (horloge digitale, barrée)', rendu: (t) => <Digital x={X} y={Y} s={1} txt="22:00" strike={prog(t, 1, 0.4)} />},
  {nom: 'TermBubble (bulle terminal)', rendu: (t) => <TermBubble x={X} y={Y} t="ENCORE UNE GAME" s={pop(t, 0.3, 0.4) * 1.6} tx={X - 60} ty={Y + 120} />},
  {nom: 'Ring + Burst (onde de choc)', rendu: (t) => <g><Ring t={t} t0={1.6} x={X} y={Y} r0={80} r1={700} d={1.0} color={C.goldHi} w={12} /><Burst t={t} t0={1.6} x={X} y={Y} r={260} n={20} color={C.goldHi} /></g>},
  {nom: 'Confetti', rendu: (t) => <Confetti t={t} t0={1.5} x={X} y={Y - 200} n={60} />},
  {nom: 'CoinRain (pluie de pièces)', rendu: (t) => <CoinRain t={t} t0={0} x={X} y0={0} y1={1500} w={900} n={40} />},
  {nom: 'SpeedLines (traînées de vitesse)', rendu: (t) => <g><SpeedLines t={t} x={X + 200} y={Y} on={1} /><RunFig x={X + 200} y={Y + 120} s={1.3} ph={t * 12} run={1} fill={C.goldHi} /></g>},
  {nom: 'Moon + Heart', rendu: (t) => <g><Moon x={X - 160} y={Y} r={80 * pop(t, 0.2, 0.4)} /><Heart x={X + 160} y={Y} s={2 * pop(t, 0.5, 0.4)} col={ROUGE} /></g>},
  {nom: 'PoseFig (poses)', rendu: () => <g>{(['stand', 'cheer', 'sitIdle', 'scared', 'slump'] as const).map((p, i) => <PoseFig key={p} x={140 + i * 200} y={Y + 150} s={1} pose={PZ[p]} fill={SQUAD[i % 4]} glow="n" id={`p${i}`} />)}</g>},
  {nom: 'Accessoires de tête', rendu: () => <g>{[<CapBack key="a" />, <Beanie key="b" />, <Spikes key="c" />, <Headset key="d" />, <TwinTails key="e" />, <Helmet key="f" />].map((h, i) => <PoseFig key={i} x={115 + i * 170} y={Y + 150} s={0.9} pose={PZ.stand} fill={C.goldHi} glow="n" id={`h${i}`} hat={h} />)}<CaptainHat x={X} y={Y - 280} s={0.8} /></g>},
  {nom: 'Me (toi : blanc → gris → doré)', rendu: (t) => <g><Me x={X - 200} y={Y + 150} pose={PZ.stand} grey={prog(t, 0.5, 0.6)} id="m1" /><Me x={X + 200} y={Y + 150} pose={PZ.cheer} gold={prog(t, 0.8, 0.8)} id="m2" /></g>},
  {nom: 'RunFig (course)', rendu: (t) => <RunFig x={lerp(200, 880, prog(t, 0, 2.5))} y={Y + 150} s={1.4} ph={t * 12} run={1} />},
  {nom: 'FillFig (se remplit d\'or)', rendu: (t) => <FillFig id="ff" x={X} y={Y + 150} s={1.5} ph={0} run={0} fill={prog(t, 0.3, 1.5)} />},
  {nom: 'NeonChest (coffre)', rendu: (t) => <NeonChest x={X} y={Y + 200} s={2.2} open={eOut(prog(t, 0.6, 0.6))} lit={1} rays={prog(t, 0.8, 0.5)} t={t} />},
  {nom: 'MiniChest (coffres en rafale)', rendu: (t) => <g>{[0, 1, 2, 3].map((i) => <MiniChest key={i} x={180 + i * 240} y={Y + 100} s={0.7} t={t} t0={0.2 + i * 0.25} />)}</g>},
  {nom: 'GiftBox (coffre-cadeau)', rendu: (t) => <GiftBox x={X} y={Y + 250} s={1.5} open={eOut(prog(t, 1, 0.6))} t={t} label="GARANTI" />},
  {nom: 'Pad (manette)', rendu: () => <Pad x={X} y={Y} s={3} />},
  {nom: 'PadBoom (la manette explose)', rendu: (t) => <PadBoom x={X} y={Y} s={2.4} t={t} t0={1.85} />},
  {nom: 'PaperPlane (avion en papier)', rendu: (t) => <PaperPlane x={lerp(200, 880, prog(t, 0.2, 1.8))} y={Y - 200 * Math.sin(Math.PI * prog(t, 0.2, 1.8))} s={1.5} rot={lerp(-20, 15, prog(t, 0.2, 1.8))} />},
  {nom: 'Trophy + Flames', rendu: (t) => <g><Trophy x={X - 180} y={Y + 100} s={1.6} /><Flames x={X + 200} y={Y + 200} s={1.4} t={t} /></g>},
  {nom: 'BigClock (horloge)', rendu: (t) => <BigClock x={X} y={Y} r={330} mins={lerp(480, 1200, eInOut(prog(t, 0.2, 1.6)))} />},
  {nom: 'AlarmClockM (réveil qui sonne)', rendu: (t) => <AlarmClockM x={X} y={Y} s={1.3} t={t} h={16} m={45} ring={prog(t, 0.5, 0.2)} />},
  {nom: 'DayCounter (compteur de jours)', rendu: (t) => <DayCounter x={X} y={Y} s={1} day={1 + 6 * prog(t, 0.3, 1.5)} titre="TA SEMAINE" max={7} />},
  {nom: 'PlanCard (planning)', rendu: (t) => <g><PlanCard x={X - 250} y={Y} s={0.95} t={t} time="17:00" label="MODE GUERRE" kind="war" col={ROUGE} act={1} /><PlanCard x={X + 250} y={Y} s={0.95} t={t} time="19:20" label="LES PORTES" kind="doors" act={1} open={prog(t, 0.6, 0.8)} /></g>},
  {nom: 'Calendar (calendrier)', rendu: (t) => <Calendar x={X} y={Y + 40} op={1} hi={prog(t, 0.6, 0.4)} mois="JANVIER" jours={31} premier={3} marque={12} />},
  {nom: 'DropGauge (jauge verticale)', rendu: (t) => <DropGauge x={X} y={Y} s={1.6} v={lerp(0.1, 1, eOut(prog(t, 0.3, 1.2)))} t={t} label="BOOST" hot={prog(t, 1.4, 0.3)} />},
  {nom: 'Gauge (aiguille)', rendu: (t) => <Gauge x={X} y={Y} s={1.4} v={lerp(0.1, 1, eOut(prog(t, 0.3, 1.2)))} t={t} label="CHANCES" />},
  {nom: 'BarChart (graphique en barres)', rendu: (t) => <BarChart x={X} y={Y + 250} s={prog(t, 0, 0.8)} t={t} gold={lerp(0, 4.5, eOut(prog(t, 1.0, 0.8)))} best={prog(t, 0.6, 0.4)} donnees={[['L', 1], ['M', 2], ['M', 1.5], ['J', 3], ['V', 1], ['S', 2]]} record={3} labelOr="DIM." />},
  {nom: 'SlotMachine (machine à sous)', rendu: (t) => <SlotMachine x={X} y={Y} s={0.95} t={t} t0={0} vals={[[0.8, '×3', false], [1.6, '?', true]]} titre="TON BOOST" />},
  {nom: 'Panel + CmtBubble (fenêtre, commentaires)', rendu: (t) => <Panel x={X} y={Y} w={820} h={520} title="COMMENTAIRES" s={pop(t, 0.1, 0.35)}>{['merci frérot', "j'ai repris", 'je lâche rien', 'go !'].map((c, i) => <CmtBubble key={i} x={0} y={-150 + i * 95} s={pop(t, 0.4 + i * 0.25, 0.3)} txt={c} col={SQUAD[i]} />)}</Panel>},
  {nom: 'CommentBox (on tape un commentaire)', rendu: (t) => <CommentBox x={X} y={Y} s={1} t={t} txt="JE REVIENS" n={Math.floor(10 * prog(t, 0.3, 1.2))} sent={prog(t, 1.7, 0.3)} />},
  {nom: 'SubBtn + ShareIcon (abonnement, partage)', rendu: (t) => <g><SubBtn x={X - 60} y={Y - 100} s={1.1} t={t} ring={prog(t, 0.5, 0.2)} done={prog(t, 1.6, 0.2)} /><ShareIcon x={X} y={Y + 150} s={1.2 * pop(t, 0.8, 0.35)} /></g>},
  {nom: 'TarotCard (carte qui se retourne)', rendu: (t) => <g>{[0, 1, 2].map((i) => <TarotCard key={i} x={X - 300 + i * 300} y={Y} s={0.85} flip={lerp(-1, 1, eInOut(prog(t, 0.4 + i * 0.4, 0.3)))} lines={['CHOIX', String(i + 1), '?']} hi={i === 2 ? prog(t, 1.8, 0.3) : 0} t={t} />)}</g>},
  {nom: 'Loupe (révèle un message caché)', rendu: (t) => <Loupe x={lerp(380, 700, prog(t, 0.3, 1.6))} y={Y} r={200} s={pop(t, 0.1, 0.35)}><rect x={0} y={Y - 300} width={1080} height={600} fill="#120C05" /><Lab x={X} y={Y + 25} t="MESSAGE CACHÉ" size={70} w={800} fill={C.goldHi} font="SG" /></Loupe>},
  {nom: 'RedX (grosse croix rouge)', rendu: (t) => <RedX x={X} y={Y} s={1.6 * (t > 0.4 ? 1 + 1.2 * (1 - eOut(prog(t, 0.4, 0.18))) : 0)} glow={0.6} />},
  {nom: 'TrailerScreen (écran façon trailer)', rendu: (t) => <TrailerScreen x={X} y={Y} w={960} h={540} s={1} t={t} frozen={prog(t, 1.6, 0.1)} p={prog(t, 0, 2.5)} titre="▶ BANDE-ANNONCE" />},
];
export const DUREE_FICHE = 2.5;
export const DUREE_CATALOGUE = FICHES.length * DUREE_FICHE;

export const Catalogue: React.FC = () => {
  usePolices();
  const frame = useCurrentFrame();
  setFID(frame);
  const t = frame / FPS;
  const i = Math.min(FICHES.length - 1, Math.floor(t / DUREE_FICHE));
  const lt = t - i * DUREE_FICHE; // le temps « local » de la fiche (0 → 2,5 s)
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Fond />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Defs />
        {FICHES[i].rendu(lt)}
        <Lab x={X} y={330} t={`${i + 1} / ${FICHES.length}`} size={30} fill={GRIS} />
        <Lab x={X} y={400} t={FICHES[i].nom} size={FICHES[i].nom.length > 30 ? 38 : 46} w={800} fill={C.goldHi} font="SG" />
      </svg>
    </AbsoluteFill>
  );
};
