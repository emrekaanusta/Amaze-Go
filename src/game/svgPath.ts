import type { ArrowDef, GridPoint } from './types';
import { getArrowDirection } from './engine';

export interface Point2D {
  x: number;
  y: number;
}

export interface SampledPath {
  d: string;
  bodyLength: number;
  extendedD: string;
  totalExtendedLength: number;
  points: Point2D[];
  extendedPoints: Point2D[];
  headAngleDeg: number;
}

function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Converts grid cells to center coordinates in SVG viewBox space,
 * and constructs smooth rounded 90-degree path data plus an extended
 * exit runway so exiting arrows glide smoothly along their actual corners.
 */
export function buildArrowGeometry(
  arrow: ArrowDef,
  cols: number,
  rows: number,
  cellSize: number,
  padding: number
): SampledPath {
  const cornerRadius = cellSize * 0.34;
  const dir = getArrowDirection(arrow);

  const centers: Point2D[] = arrow.cells.map((c) => ({
    x: padding + (c.x + 0.5) * cellSize,
    y: padding + (c.y + 0.5) * cellSize,
  }));

  // Slightly shorten the final tip point so the arrowhead sits crisply on cell center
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

  // Extended runway beyond the board edge
  const lastCenter = centers[centers.length - 1];
  const boardEdgeDist =
    Math.max(cols, rows) * cellSize + totalLength + cellSize * 2.2;
  const farEnd: Point2D = {
    x: lastCenter.x + dir.dx * boardEdgeDist,
    y: lastCenter.y + dir.dy * boardEdgeDist,
  };

  const extendedCenters = [...centers.slice(0, -1), lastCenter, farEnd];
  const ext = buildRoundedPolyline(extendedCenters, cornerRadius);

  const headAngleDeg = (Math.atan2(dir.dy, dir.dx) * 180) / Math.PI;

  return {
    d,
    bodyLength: totalLength,
    extendedD: ext.d,
    totalExtendedLength: ext.totalLength,
    points: densePoints,
    extendedPoints: ext.densePoints,
    headAngleDeg,
  };
}

function buildRoundedPolyline(
  pts: Point2D[],
  radius: number
): { d: string; densePoints: Point2D[]; totalLength: number } {
  if (pts.length < 2) {
    return { d: '', densePoints: pts, totalLength: 0 };
  }

  const commands: string[] = [`M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`];
  const dense: Point2D[] = [pts[0]];
  let totalLen = 0;
  let prevAnchor = pts[0];

  for (let i = 1; i < pts.length - 1; i++) {
    const pPrev = pts[i - 1];
    const pCurr = pts[i];
    const pNext = pts[i + 1];

    const dIn = dist(pPrev, pCurr);
    const dOut = dist(pCurr, pNext);

    const vInX = (pCurr.x - pPrev.x) / dIn;
    const vInY = (pCurr.y - pPrev.y) / dIn;
    const vOutX = (pNext.x - pCurr.x) / dOut;
    const vOutY = (pNext.y - pCurr.y) / dOut;

    // Check if collinear (straight through)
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

    // Sample quadratic curve into 6 micro-segments for accurate length & tangent
    let prevQ = entry;
    for (let s = 1; s <= 6; s++) {
      const t = s / 6;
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
