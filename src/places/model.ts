export type PlaceId = "stadium" | "cinema";

export type Seat = {
  id: string;
  x: number;
  y: number;
  z: number;
  /** Radians around Y. The sitter looks along local +Z, so π faces world -Z. */
  yaw: number;
  taken: boolean;
  color: string;
};

export type Vec3 = [number, number, number];

export type PlaceModel = {
  id: PlaceId;
  title: string;
  kicker: string;
  line: string;
  ticket: string;
  stageName: string;
  stage: Vec3;
  overview: { position: Vec3; target: Vec3 };
  seats: Seat[];
  fog: string;
  background: string;
  seat: string;
  seatTaken: string;
  accent: string;
  floor: string;
};

const taken = (n: number) => n % 7 === 0 || n % 11 === 0;

const stadiumSeats = (): Seat[] => {
  const seats: Seat[] = [];
  let n = 0;
  for (let row = 0; row < 8; row += 1) {
    let number = 0;
    for (let i = 0; i < 18; i += 1) {
      if (i === 8 || i === 9) continue;
      n += 1;
      number += 1;
      const section = i < 8 ? 0 : 1;
      seats.push({
        id: `${String.fromCharCode(65 + row)}${number}`,
        x: (i - 8.5) * 0.5,
        y: 0.2 + row * 0.36,
        z: 6.7 + row * 0.82,
        yaw: Math.PI,
        taken: taken(n),
        color: section === 0 ? "#1d4e86" : "#d5dde6",
      });
    }
  }
  for (let row = 0; row < 8; row += 1) {
    let number = 0;
    for (let i = 0; i < 18; i += 1) {
      if (i === 8 || i === 9) continue;
      n += 1;
      number += 1;
      const section = i < 8 ? 0 : 1;
      seats.push({
        id: `${String.fromCharCode(82 + row)}${number}`,
        x: (i - 8.5) * 0.5,
        y: 0.2 + row * 0.36,
        z: -6.7 - row * 0.82,
        yaw: 0,
        taken: taken(n),
        color: section === 0 ? "#1d4e86" : "#d5dde6",
      });
    }
  }
  return seats;
};

const cinemaSeats = (): Seat[] => {
  const seats: Seat[] = [];
  let n = 0;
  for (let row = 0; row < 7; row += 1) {
    for (let i = 0; i < 10; i += 1) {
      n += 1;
      const gap = i >= 5 ? 0.62 : 0;
      seats.push({
        id: `${String.fromCharCode(65 + row)}${i + 1}`,
        x: -2.85 + i * 0.6 + gap,
        y: row * 0.28,
        z: 0.85 + row * 0.78,
        yaw: Math.PI,
        taken: taken(n),
        color: "#6a2432",
      });
    }
  }
  return seats;
};

export const places: Record<PlaceId, PlaceModel> = {
  stadium: {
    id: "stadium",
    title: "Stadium",
    kicker: "Night match",
    line: "Both stands. The match from your seat.",
    ticket: "Either stand · sit together",
    stageName: "the pitch",
    stage: [0, 0.45, 0],
    overview: { position: [0, 4.6, 13.8], target: [0, 0.9, 1.5] },
    seats: stadiumSeats(),
    fog: "#05070c",
    background: "#05070c",
    seat: "#1d4e86",
    seatTaken: "#12161c",
    accent: "#ffb020",
    floor: "#12301f",
  },
  cinema: {
    id: "cinema",
    title: "Cinema",
    kicker: "Velvet hall",
    line: "A dark room, and the film from your seat.",
    ticket: "Screen 2 · tonight",
    stageName: "the film",
    stage: [0, 2.2, -6.35],
    overview: { position: [0, 7.15, 10.7], target: [0, 0.42, 1.35] },
    seats: cinemaSeats(),
    fog: "#10080c",
    background: "#10080c",
    seat: "#6a2432",
    seatTaken: "#2c1218",
    accent: "#f0d7a2",
    floor: "#1a1014",
  },
};

export const placeList = [places.stadium, places.cinema];

export const isPlaceId = (value: string | undefined): value is PlaceId =>
  value === "stadium" || value === "cinema";

export const eyeFromSeat = (seat: Seat, stage: Vec3): { position: Vec3; target: Vec3 } => {
  const dx = seat.x - stage[0];
  const dz = seat.z - stage[2];
  const len = Math.hypot(dx, dz) || 1;
  return {
    position: [seat.x + (dx / len) * 0.28, seat.y + 1.02, seat.z + (dz / len) * 0.28],
    target: [stage[0], stage[1], stage[2]],
  };
};
