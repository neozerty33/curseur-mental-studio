// ═════════════ Caméra virtuelle (vidéo 34) : un drone lent au-dessus de l'île de nuit ═════════════
type Pose = {x: number; y: number; z: number};
type Seg = {s: number; d: number; e: (p: number) => number; to: (t: number) => Pose; sub?: (t: number) => {x: number; y: number}; drift?: number; slide?: {x: number; y: number}; blend?: number};
const P = (x: number, y: number, z: number) => () => ({x, y, z});
const S = (x: number, y: number) => () => ({x, y});
// qualité : vue d'ensemble (l'île sur toute la largeur) z ≈ 0,90 → zoom maximum ×1,5 = 1,35 ; on plafonne à 1,30 (dérive comprise)
const Z_OV = 0.9;
const Z_SKY = 0.84;   // la 1re et la dernière image (boucle) : un peu plus haut, les nuages devant
const Z_MAX = 1.3;
const CAM_START: Pose = {x: ISLE.x, y: ISLE.y + 10, z: Z_SKY};
const SUB_START = {x: ISLE.x, y: ISLE.y};
const START_DRIFT = 0.03;
const SEGS: Seg[] = [
  // ── le hook : DEMAIN (coup de zoom) ; ×10 (l'onde de choc)
  {s: Q.DEMAIN0 - 0.04, d: 0.14, e: EASE_WHIP, to: P(ISLE.x, ISLE.y, 0.98), drift: 0},
  {s: Q.DEMAIN0 + 0.3, d: 1.4, e: EASE_MOVE, to: P(ISLE.x, ISLE.y - 20, 0.92), drift: 0.03},
  {s: Q.FOISDIX3 - 0.04, d: 0.14, e: EASE_WHIP, to: P(ISLE.x, ISLE.y, 1.1), drift: 0},
  {s: Q.FOISDIX3 + 0.3, d: 0.8, e: EASE_MOVE, to: P(ISLE.x, ISLE.y, Z_OV), drift: 0.03},
  // ── le planning : dérive lente au-dessus de l'île assombrie
  {s: Q.PLANNING4 - 0.3, d: 7.6, e: EASE_SLOW, to: P(ISLE.x - 120, ISLE.y - 80, 1.0), drift: 0.04},
  {s: Q.H1720_9 - 0.04, d: 0.14, e: EASE_WHIP, to: P(ISLE.x - 120, ISLE.y - 80, 1.1), drift: 0.02},
  {s: Q.H1720_9 + 0.3, d: 7.4, e: EASE_SLOW, to: P(ISLE.x + 140, ISLE.y + 40, 1.02), drift: 0.03},
  {s: Q.EVENT12 - 0.1, d: 1.2, e: EASE_MOVE, to: P(ISLE.x, ISLE.y, 0.95), drift: 0.03},
  // ── la mission de ce soir : la nuit bien nette, les villages éclairés
  {s: Q.SOIR14 - 0.2, d: 1.4, e: EASE_MOVE, to: P(VILLAGE.x - 40, VILLAGE.y - 140, 1.16), drift: 0.05},
  {s: Q.FATIGUE18 - 0.04, d: 0.14, e: EASE_WHIP, to: P(VILLAGE.x - 40, VILLAGE.y - 140, 1.26), drift: 0},
  // ── les situations WTF : survol
  {s: Q.MERE19 - 0.2, d: 9.5, e: EASE_SLOW, to: P(ISLE.x + 200, ISLE.y - 120, 1.0), drift: 0.03},
  // ── « Imagine. Demain soir. » : zoom lent vers le village éclairé ; le coffre explose
  {s: Q.IMAGINE25 - 0.1, d: 3.4, e: EASE_SLOW, to: P(VILLAGE.x, VILLAGE.y, 1.2), drift: 0.05},
  {s: Q.EXPLOSE29 - 0.04, d: 0.12, e: EASE_WHIP, to: P(VILLAGE.x, VILLAGE.y, Z_MAX), drift: 0},
  {s: Q.EXPLOSE29 + 0.3, d: 0.8, e: EASE_MOVE, to: P(VILLAGE.x, VILLAGE.y - 40, 1.1), drift: 0.03},
  {s: Q.LACHE31 - 0.2, d: 2.6, e: EASE_SLOW, to: P(ISLE.x, ISLE.y, 1.0), drift: 0.02},
  // ── la fin : la caméra remonte au-dessus de l'île → la 1re image (boucle)
  {s: Q.TERMINE35 - 0.3, d: DUR19 - (Q.TERMINE35 - 0.3) - 0.15, e: EASE_SLOW, to: P(CAM_START.x, CAM_START.y, Z_SKY), drift: 0},
];
