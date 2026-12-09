import type { ArrowDef, Direction, GridPoint, MirrorDef } from './types';
import { getArrowDirection, inspectArrowPath } from './engine';

export interface Point2D {
  x: number;
  y: number;
}

export interface MirrorArcMarker {
  mirrorId: string;
  cell: GridPoint;
  distanceFromStart: number;
  point: Point2D;
}

export interface SampledPath {
  d: string;
  bodyLength: number;
  extendedD: string;
  totalExtendedLength: number;
  /** Arc distance from start where the arrow head crosses the outer board edge. */
  boardExitDistance: number;
  /** Exact SVG coordinates where the arrow leaves the outer board edge. */
  boardExitPoint: Point2D;
  /** Exact travel offset needed for the entire arrow tail to clear the board edge. */
  exitTravelDistance: number;
  points: Point2D[];
  extendedPoints: Point2D[];
  headAngleDeg: number;
  mirrorMarkers: MirrorArcMarker[];
}

function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Converts grid cells to SVG center coordinates and constructs smooth rounded
 * 90-degree path data plus an extended exit runway that follows any Mirror
 * reflections in 1:1 geometric agreement with the collision engine.
 */
export function buildArrowGeometry(
  arrow: ArrowDef,
  cols: number,
  rows: number,
  cellSize: number,
  padding: number,
  mirrors: MirrorDef[] = []
): SampledPath {
  const cornerRadius = cellSize * 0.34;
  const dir = getArrowDirection(arrow);

  const centers: Point2D[] = arrow.cells.map((c) => ({
    x: padding + (c.x + 0.5) * cellSize,
    y: padding + (c.y + 0.5) * cellSize,
  }));

  const headTipInset = cellSize * 0.14;
  const shaftEnd: Point2D = {
    x: centers[centers.length - 1].x - dir.dx * headTipInset,
    y: centers[centers.length - 1].y - dir.dy * headTipInset,
  };

  const bodyCenters = [...centers.slice(0, -1), shaftEnd];
  const { d, densePoints, totalLength } = buildRoundedPolyline(
    bodyCenters,
    cornerRadius
  );

  // Compute exact reflection waypoints along the clear mirror route (ignoring temporary arrow blockers)
  const routeCheck = inspectArrowPath(
    arrow,
    {
      id: 0,
      mode: mirrors.length > 0 ? 'mirror' : 'switch_gate',
      numberLabel: '',
      title: '',
      subtitle: '',
      objective: '',
      difficultyTag: '',
      cols,
      rows,
      maxLives: 3,
      arrows: [arrow],
      gates: [],
      mirrors,
    },
    [arrow.id],
    []
  );

  const lastCenter = centers[centers.length - 1];
  const reflectionSvgPoints: Point2D[] = routeCheck.reflections.map((r) => ({
    x: padding + (r.cell.x + 0.5) * cellSize,
    y: padding + (r.cell.y + 0.5) * cellSize,
  }));

  const exitDir: Direction = routeCheck.clear ? routeCheck.exitDirection : dir;
  const lastTurnOrHead =
    reflectionSvgPoints.length > 0
      ? reflectionSvgPoints[reflectionSvgPoints.length - 1]
      : lastCenter;

  // Exact point on the outer grid border where the arrow exits
  const boardExitPoint: Point2D = {
    x:
      exitDir.dx === 1
        ? padding + cols * cellSize
        : exitDir.dx === -1
        ? padding
        : lastTurnOrHead.x,
    y:
      exitDir.dy === 1
        ? padding + rows * cellSize
        : exitDir.dy === -1
        ? padding
        : lastTurnOrHead.y,
  };

  // Distance from last turn/head to outer board edge along exitDir
  const exitMarginPx = cellSize * 1.45;
  let distToEdge = exitMarginPx;
  if (exitDir.dx === 1) {
    distToEdge = padding + cols * cellSize - lastTurnOrHead.x + exitMarginPx;
  } else if (exitDir.dx === -1) {
    distToEdge = lastTurnOrHead.x - padding + exitMarginPx;
  } else if (exitDir.dy === 1) {
    distToEdge = padding + rows * cellSize - lastTurnOrHead.y + exitMarginPx;
  } else if (exitDir.dy === -1) {
    distToEdge = lastTurnOrHead.y - padding + exitMarginPx;
  }

  // Add full arrow body length beyond the edge so the entire tail disappears off-board cleanly
  const runwayDist = Math.max(cellSize * 2, distToEdge + totalLength + cellSize);
  const farEnd: Point2D = {
    x: lastTurnOrHead.x + exitDir.dx * runwayDist,
    y: lastTurnOrHead.y + exitDir.dy * runwayDist,
  };

  const extendedCenters: Point2D[] = [
    ...centers.slice(0, -1),
    lastCenter,
    ...reflectionSvgPoints,
    farEnd,
  ];
  const ext = buildRoundedPolyline(extendedCenters, cornerRadius);

  // Measure arc distance monotonically along extendedPoints where each mirror center lies
  let minArcSearch = totalLength;
  const mirrorMarkers: MirrorArcMarker[] = routeCheck.reflections.map(
    (ref, idx) => {
      const mPt = reflectionSvgPoints[idx];
      const dStart = findClosestArcDistance(
        ext.densePoints,
        mPt,
        minArcSearch
      );
      minArcSearch = dStart + cellSize * 0.25;
      return {
        mirrorId: ref.mirrorId,
        cell: ref.cell,
        distanceFromStart: dStart,
        point: mPt,
      };
    }
  );

  const boardExitDistance = findClosestArcDistance(
    ext.densePoints,
    boardExitPoint,
    minArcSearch
  );

  // Distance required so the tail clears beyond the board boundary
  const tailClearPoint: Point2D = {
    x:
      exitDir.dx === 1
        ? padding + cols * cellSize + cellSize * 0.75
        : exitDir.dx === -1
        ? padding - cellSize * 0.75
        : lastTurnOrHead.x,
    y:
      exitDir.dy === 1
        ? padding + rows * cellSize + cellSize * 0.75
        : exitDir.dy === -1
        ? padding - cellSize * 0.75
        : lastTurnOrHead.y,
  };
  const edgeExitDistance = findClosestArcDistance(
    ext.densePoints,
    tailClearPoint,
    minArcSearch
  );
  const exitTravelDistance = Math.max(
    cellSize * 2.4,
    edgeExitDistance + totalLength * 0.22
  );

  const headAngleDeg = (Math.atan2(dir.dy, dir.dx) * 180) / Math.PI;

  return {
    d,
    bodyLength: totalLength,
    extendedD: ext.d,
    totalExtendedLength: ext.totalLength,
    boardExitDistance,
    boardExitPoint,
    exitTravelDistance,
    points: densePoints,
    extendedPoints: ext.densePoints,
    headAngleDeg,
    mirrorMarkers,
  };
}

function findClosestArcDistance(
  densePoints: Point2D[],
  target: Point2D,
  minWalked = 0
): number {
  if (densePoints.length === 0) return 0;
  if (densePoints.length === 1) return 0;

  let walked = 0;
  let bestDistToTarget = Infinity;
  let bestWalked = minWalked;

  for (let i = 0; i < densePoints.length - 1; i++) {
    const a = densePoints[i];
    const b = densePoints[i + 1];
    const abX = b.x - a.x;
    const abY = b.y - a.y;
    const segLenSq = abX * abX + abY * abY;
    const segLen = Math.sqrt(segLenSq);

    if (segLen < 1e-6) continue;

    // Only consider points on [a, b] at arc distance >= minWalked
    const minT = Math.max(0, Math.min(1, (minWalked - walked) / segLen));
    if (walked + segLen + 1e-3 >= minWalked) {
      const rawT =
        ((target.x - a.x) * abX + (target.y - a.y) * abY) / segLenSq;
      const t = Math.max(minT, Math.min(1, rawT));
      const projX = a.x + abX * t;
      const projY = a.y + abY * t;
      const d = Math.hypot(target.x - projX, target.y - projY);
      if (d < bestDistToTarget) {
        bestDistToTarget = d;
        bestWalked = walked + segLen * t;
      }
    }

    walked += segLen;
  }
  return bestWalked;
}

function buildRoundedPolyline(
  pts: Point2D[],
  radius: number
): { d: string; densePoints: Point2D[]; totalLength: number } {
  if (pts.length < 2) {
    return { d: '', densePoints: pts, totalLength: 0 };
  }

  const commands: string[] = [
    `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`,
  ];
  const dense: Point2D[] = [pts[0]];
  let totalLen = 0;
  let prevAnchor = pts[0];

  for (let i = 1; i < pts.length - 1; i++) {
    const pPrev = pts[i - 1];
    const pCurr = pts[i];
    const pNext = pts[i + 1];

    const dIn = dist(pPrev, pCurr);
    const dOut = dist(pCurr, pNext);
    if (dIn < 1e-4 || dOut < 1e-4) continue;

    const vInX = (pCurr.x - pPrev.x) / dIn;
    const vInY = (pCurr.y - pPrev.y) / dIn;
    const vOutX = (pNext.x - pCurr.x) / dOut;
    const vOutY = (pNext.y - pCurr.y) / dOut;

    const cross = Math.abs(vInX * vOutY - vInY * vOutX);
    if (cross < 0.01) {
      commands.push(`L ${pCurr.x.toFixed(2)} ${pCurr.y.toFixed(2)}`);
      totalLen += dist(prevAnchor, pCurr);
      dense.push(pCurr);
      prevAnchor = pCurr;
      continue;
    }

    const r = Math.min(radius, dIn * 0.45, dOut * 0.45);
    const entry: Point2D = {
      x: pCurr.x - vInX * r,
      y: pCurr.y - vInY * r,
    };
    const exit: Point2D = {
      x: pCurr.x + vOutX * r,
      y: pCurr.y + vOutY * r,
    };

    commands.push(`L ${entry.x.toFixed(2)} ${entry.y.toFixed(2)}`);
    totalLen += dist(prevAnchor, entry);
    dense.push(entry);

    commands.push(
      `Q ${pCurr.x.toFixed(2)} ${pCurr.y.toFixed(2)} ${exit.x.toFixed(2)} ${exit.y.toFixed(2)}`
    );

    let prevQ = entry;
    for (let s = 1; s <= 10; s++) {
      const t = s / 10;
      const omt = 1 - t;
      const qPt: Point2D = {
        x: omt * omt * entry.x + 2 * omt * t * pCurr.x + t * t * exit.x,
        y: omt * omt * entry.y + 2 * omt * t * pCurr.y + t * t * exit.y,
      };
      totalLen += dist(prevQ, qPt);
      dense.push(qPt);
      prevQ = qPt;
    }
    prevAnchor = exit;
  }

  const last = pts[pts.length - 1];
  commands.push(`L ${last.x.toFixed(2)} ${last.y.toFixed(2)}`);
  totalLen += dist(prevAnchor, last);
  dense.push(last);

  return {
    d: commands.join(' '),
    densePoints: dense,
    totalLength: totalLen,
  };
}

/**
 * Samples position and tangent angle (degrees) at arc length `distance` along `densePoints`.
 */
export function samplePolylineAtDistance(
  densePoints: Point2D[],
  distance: number
): { x: number; y: number; angleDeg: number } {
  if (densePoints.length === 0) return { x: 0, y: 0, angleDeg: 0 };
  if (densePoints.length === 1 || distance <= 0) {
    const p0 = densePoints[0];
    const p1 = densePoints[1] ?? p0;
    return {
      x: p0.x,
      y: p0.y,
      angleDeg: (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI,
    };
  }

  let walked = 0;
  for (let i = 0; i < densePoints.length - 1; i++) {
    const a = densePoints[i];
    const b = densePoints[i + 1];
    const segLen = dist(a, b);
    if (segLen < 1e-4) continue;
    if (walked + segLen >= distance) {
      const frac = (distance - walked) / segLen;
      return {
        x: a.x + (b.x - a.x) * frac,
        y: a.y + (b.y - a.y) * frac,
        angleDeg: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
      };
    }
    walked += segLen;
  }

  const last = densePoints[densePoints.length - 1];
  const prev = densePoints[densePoints.length - 2];
  return {
    x: last.x,
    y: last.y,
    angleDeg: (Math.atan2(last.y - prev.y, last.x - prev.x) * 180) / Math.PI,
  };
}

export function gridPointToSvg(
  pt: GridPoint,
  cellSize: number,
  padding: number
): Point2D {
  return {
    x: padding + (pt.x + 0.5) * cellSize,
    y: padding + (pt.y + 0.5) * cellSize,
  };
}
