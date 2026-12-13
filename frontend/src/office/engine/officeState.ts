import type { AgentData, Direction } from '../../core/types';
import { BUILDING, getTargetSpotForAgent } from '../layout/officeMap';

export interface CharacterEntity {
  id: string;
  data: AgentData;
  x: number;
  y: number;
  floor: 1 | 2 | 3;
  targetX: number;
  targetY: number;
  targetFloor: 1 | 2 | 3;
  targetDir: Direction;
  dir: Direction;
  isMoving: boolean;
  inElevator: boolean;
  animTimer: number;
  frame: number;
  blinkTimer: number;
  isBlinking: boolean;
  spawnTimer: number;
}

export interface StreetCar {
  x: number;
  speed: number;
  variant: 'blue' | 'red';
}

export class OfficeEngineState {
  characters = new Map<string, CharacterEntity>();
  cars: StreetCar[] = [
    { x: 160, speed: 46, variant: 'blue' },
    { x: 820, speed: -40, variant: 'red' },
  ];
  elevatorY: number = BUILDING.floors[1].floorY;
  elevatorMoving = false;
  cloudOffset = 0;
  time = 0;

  syncAgents(agents: AgentData[]): void {
    const activeIds = new Set<string>();
    const bucketCounts = new Map<string, number>();

    for (const agent of agents) {
      activeIds.add(agent.id);
      const bucketKey =
        agent.state === 'coffee' || agent.state === 'gaming' || agent.state === 'rest'
          ? agent.state
          : agent.isSubagent
            ? 'subagent'
            : agent.room;
      const idx = bucketCounts.get(bucketKey) ?? 0;
      bucketCounts.set(bucketKey, idx + 1);

      const spot = getTargetSpotForAgent(agent, idx);
      const existing = this.characters.get(agent.id);
      if (existing) {
        existing.data = agent;
        existing.targetX = spot.x;
        existing.targetY = spot.y;
        existing.targetFloor = spot.floor;
        existing.targetDir = spot.dir;
      } else {
        this.characters.set(agent.id, {
          id: agent.id,
          data: agent,
          x: spot.x,
          y: spot.y,
          floor: spot.floor,
          targetX: spot.x,
          targetY: spot.y,
          targetFloor: spot.floor,
          targetDir: spot.dir,
          dir: spot.dir,
          isMoving: false,
          inElevator: false,
          animTimer: Math.random() * 2,
          frame: 0,
          blinkTimer: 1.5 + Math.random() * 3.5,
          isBlinking: false,
          spawnTimer: 0.4,
        });
      }
    }

    for (const id of this.characters.keys()) {
      if (!activeIds.has(id)) {
        this.characters.delete(id);
      }
    }
  }

  update(dt: number): void {
    const clampedDt = Math.min(dt, 0.1);
    this.time += clampedDt;
    this.cloudOffset = (this.cloudOffset + clampedDt * 5) % 680;

    for (const car of this.cars) {
      car.x += car.speed * clampedDt;
      if (car.speed > 0 && car.x > 1360) car.x = -80;
      if (car.speed < 0 && car.x < -80) car.x = 1360;
    }

    let elevatorTargetY = this.elevatorY;
    let someoneNeedsElevator = false;

    for (const ch of this.characters.values()) {
      if (ch.spawnTimer > 0) {
        ch.spawnTimer = Math.max(0, ch.spawnTimer - clampedDt);
      }

      ch.blinkTimer -= clampedDt;
      if (ch.blinkTimer <= 0) {
        if (ch.isBlinking) {
          ch.isBlinking = false;
          ch.blinkTimer = 2.2 + Math.random() * 3.8;
        } else {
          ch.isBlinking = true;
          ch.blinkTimer = 0.14;
        }
      }

      const speed = 104;
      if (ch.floor !== ch.targetFloor) {
        someoneNeedsElevator = true;
        const elevX = BUILDING.elevX;
        const hallY = BUILDING.floors[ch.floor].hallY;
        const dx = elevX - ch.x;
        const dyHall = hallY - ch.y;

        if (Math.abs(dyHall) > 2 && Math.abs(dx) > 4) {
          ch.inElevator = false;
          ch.isMoving = true;
          ch.dir = dyHall > 0 ? 'down' : 'up';
          ch.y += Math.sign(dyHall) * Math.min(Math.abs(dyHall), speed * clampedDt);
        } else if (Math.abs(dx) > 2) {
          ch.inElevator = false;
          ch.isMoving = true;
          ch.dir = dx > 0 ? 'right' : 'left';
          ch.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * clampedDt);
        } else {
          ch.x = elevX;
          ch.isMoving = false;
          ch.inElevator = true;
          ch.dir = 'down';
          const destHallY = BUILDING.floors[ch.targetFloor].hallY;
          elevatorTargetY = BUILDING.floors[ch.targetFloor].floorY;
          const dyElev = destHallY - ch.y;
          if (Math.abs(dyElev) > 2) {
            ch.y += Math.sign(dyElev) * Math.min(Math.abs(dyElev), 90 * clampedDt);
          } else {
            ch.y = destHallY;
            ch.floor = ch.targetFloor;
            ch.inElevator = false;
          }
        }
      } else {
        ch.inElevator = false;
        const dx = ch.targetX - ch.x;
        const dy = ch.targetY - ch.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1.5) {
          ch.isMoving = true;
          if (Math.abs(dx) > Math.abs(dy)) {
            ch.dir = dx > 0 ? 'right' : 'left';
          } else {
            ch.dir = dy > 0 ? 'down' : 'up';
          }
          const step = Math.min(dist, speed * clampedDt);
          ch.x += (dx / dist) * step;
          ch.y += (dy / dist) * step;
        } else {
          ch.x = ch.targetX;
          ch.y = ch.targetY;
          ch.isMoving = false;
          ch.dir = ch.targetDir;
        }
      }

      ch.animTimer += clampedDt;
      const stepDur = ch.isMoving ? 0.16 : 0.42;
      if (ch.animTimer >= stepDur) {
        ch.animTimer = 0;
        ch.frame = (ch.frame + 1) % 4;
      }
    }

    if (someoneNeedsElevator) {
      this.elevatorY += (elevatorTargetY - this.elevatorY) * Math.min(1, clampedDt * 6);
      this.elevatorMoving = true;
    } else {
      this.elevatorMoving = false;
    }
  }
}
