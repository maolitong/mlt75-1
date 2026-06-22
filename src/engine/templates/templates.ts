import type { ControlPoint, Vec3, TemplateType } from '@/types';

const generateId = (): string => Math.random().toString(36).substring(2, 9);

function createPoint(x: number, y: number, z: number): ControlPoint {
  return { id: generateId(), position: { x, y, z } };
}

export function generateLoop(
  startPos: Vec3,
  radius: number = 8,
  segments: number = 12
): ControlPoint[] {
  const points: ControlPoint[] = [];

  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const x = startPos.x + Math.sin(angle) * radius;
    const y = startPos.y + radius + Math.cos(angle) * radius;
    const z = startPos.z;
    points.push(createPoint(x, y, z));
  }

  return points;
}

export function generateHalfLoop(
  startPos: Vec3,
  radius: number = 8,
  segments: number = 8
): ControlPoint[] {
  const points: ControlPoint[] = [];

  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI;
    const x = startPos.x + Math.sin(angle) * radius;
    const y = startPos.y + radius - Math.cos(angle) * radius;
    const z = startPos.z;
    points.push(createPoint(x, y, z));
  }

  return points;
}

export function generateHelix(
  startPos: Vec3,
  radius: number = 6,
  height: number = 20,
  turns: number = 2,
  segments: number = 20
): ControlPoint[] {
  const points: ControlPoint[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = t * Math.PI * 2 * turns;
    const x = startPos.x + Math.cos(angle) * radius;
    const y = startPos.y + height * t;
    const z = startPos.z + Math.sin(angle) * radius;
    points.push(createPoint(x, y, z));
  }

  return points;
}

export function generateHill(
  startPos: Vec3,
  width: number = 20,
  height: number = 15,
  segments: number = 8
): ControlPoint[] {
  const points: ControlPoint[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = startPos.x + width * (t - 0.5) * 2;
    const y = startPos.y + Math.sin(t * Math.PI) * height;
    const z = startPos.z;
    points.push(createPoint(x, y, z));
  }

  return points;
}

export function generateCamelback(
  startPos: Vec3,
  width: number = 30,
  height: number = 12,
  numHills: number = 3,
  segments: number = 12
): ControlPoint[] {
  const points: ControlPoint[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = startPos.x + width * (t - 0.5) * 2;
    const y = startPos.y + Math.abs(Math.sin(t * Math.PI * numHills)) * height;
    const z = startPos.z;
    points.push(createPoint(x, y, z));
  }

  return points;
}

export function generateSCurve(
  startPos: Vec3,
  length: number = 30,
  amplitude: number = 10,
  segments: number = 10
): ControlPoint[] {
  const points: ControlPoint[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = startPos.x + length * (t - 0.5) * 2;
    const y = startPos.y + Math.sin(t * Math.PI * 2) * amplitude * 0.5;
    const z = startPos.z + Math.sin(t * Math.PI) * amplitude;
    points.push(createPoint(x, y, z));
  }

  return points;
}

export const templates: { type: TemplateType; name: string; description: string }[] = [
  { type: 'loop', name: '垂直环圈', description: '完整的360度垂直环圈' },
  { type: 'helix', name: '螺旋上升', description: '螺旋式上升轨道' },
  { type: 'hill', name: '驼峰', description: '单个拱形驼峰' },
  { type: 'camelback', name: '连续驼峰', description: '多个连续的驼峰' },
  { type: 'sCurve', name: 'S形弯道', description: '水平S形曲线' },
];

export function generateTemplate(
  type: TemplateType,
  startPos: Vec3,
  scale: number = 1
): ControlPoint[] {
  switch (type) {
    case 'loop':
      return generateLoop(startPos, 8 * scale);
    case 'helix':
      return generateHelix(startPos, 6 * scale, 20 * scale, 2);
    case 'hill':
      return generateHill(startPos, 20 * scale, 15 * scale);
    case 'camelback':
      return generateCamelback(startPos, 30 * scale, 12 * scale);
    case 'sCurve':
      return generateSCurve(startPos, 30 * scale, 10 * scale);
    default:
      return [];
  }
}
