import { Canvas } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import * as THREE from "three";
import { useBooking } from "../booking/store";
import { isPlaceId, places, type Seat, type Vec3 } from "../places/model";
import { Hall } from "../scene/Hall";
import { BackLink, HomeMark } from "./nav";

const farOverview: { position: Vec3; target: Vec3 } = {
  position: [0, 4.6, -13.8],
  target: [0, 0.9, -1.5],
};

const partyRun = (seats: Seat[], id: string, count: number) => {
  const index = seats.findIndex((seat) => seat.id === id);
  const start = seats[index];
  if (!start) return [];
  const row = start.id[0] ?? "";
  const run: string[] = [];
  for (let i = index; i < seats.length && run.length < count; i += 1) {
    const next = seats[i];
    const prev = seats.find((seat) => seat.id === run[run.length - 1]);
    if (!next || !next.id.startsWith(row) || next.taken) break;
    if (prev && Math.abs(next.x - prev.x) > 0.7) break;
    run.push(next.id);
  }
  return run.length === count ? run : [];
};

export function SeatHall() {
  const { place: placeParam } = useParams();
  const navigate = useNavigate();
  const { guest, seatIds, saveSeats, clearSeat, finish } = useBooking();
  const [note, setNote] = useState("");
  const [leaving, setLeaving] = useState<string | null>(null);
  const [navigating, setNavigating] = useState(false);
  const [farSide, setFarSide] = useState(false);
  const place = isPlaceId(placeParam) ? places[placeParam] : null;

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => setNavigating(true), 1400);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  useEffect(() => {
    if (!navigating || !leaving) return;
    const timer = window.setTimeout(() => {
      finish(leaving);
      navigate("/", { replace: true });
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [navigating, leaving, finish, navigate]);

  if (!place) return <Navigate to="/" replace />;
  if (!guest || guest.place !== place.id) {
    if (leaving) return null;
    return <Navigate to={`/${place.id}/details`} replace />;
  }

  const stepFree = place.id === "cinema" && guest.detail === "Step-free seat";
  const blocked = (id: string) => stepFree && !id.startsWith("A");
  const seat = place.seats.find((item) => item.id === seatIds[0]) ?? null;
  const label = seatIds.length > 1 ? `Seats ${seatIds.join(", ")}` : seat ? `Seat ${seat.id}` : "Pick a free seat";

  const onPick = (id: string) => {
    if (blocked(id)) {
      setNote("Step-free seats are the front row.");
      return;
    }
    if (place.id === "stadium") {
      const count = Number(guest.detail) || 1;
      const run = partyRun(place.seats, id, count);
      if (run.length === 0) {
        setNote(`Need ${count} free seats together in that row.`);
        return;
      }
      setNote("");
      saveSeats(run);
      return;
    }
    setNote("");
    saveSeats([id]);
  };

  return (
    <main className={`hall hall-${place.id}`}>
      <header className="hall-bar">
        <div className="hall-nav">
          <HomeMark />
          <BackLink to={`/${place.id}/details`} />
        </div>
        <div className="hall-title">
          <span>{place.kicker}</span>
          <strong>{place.title}</strong>
        </div>
        <div className="hall-tools">
          {place.id === "stadium" && !leaving ? (
            <button
              type="button"
              className="stand-switch"
              onClick={() => {
                setNote("");
                clearSeat();
                setFarSide((side) => !side);
              }}
            >
              Other stand
            </button>
          ) : null}
          <p className="hall-guest">{guest.name}</p>
        </div>
      </header>
      <Canvas
        shadows
        dpr={[1, 1.75]}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        camera={{ position: place.overview.position, fov: 40, near: 0.08, far: 80 }}
        className="hall-canvas"
      >
        <Hall
          place={place}
          selectedIds={seatIds}
          blocked={blocked}
          onPick={onPick}
          overview={place.id === "stadium" && farSide ? farOverview : undefined}
        />
      </Canvas>
      {!leaving ? <aside className={seat ? "hall-dock" : "hall-dock is-waiting"}>
        <p className="dock-title">{label}</p>
        <p className="quiet">
          {seat
            ? `This is the view from ${seat.id}. Book it when it looks right.`
            : `Sit, and the view moves to ${place.stageName}.`}
        </p>
        {note ? <p className="dock-note">{note}</p> : null}
        {stepFree && !seat ? <p className="dock-note">Front row only.</p> : null}
        {place.id === "cinema" ? <p className="dock-credit">Sintel, Blender Foundation.</p> : null}
        <div className="legend">
          <span><i className="swatch free" /> Free</span>
          <span><i className="swatch taken" /> Taken</span>
          <span><i className="swatch yours" /> Yours</span>
        </div>
        {seat && !leaving ? (
          <div className="dock-actions">
            <button
              type="button"
              className="book"
              onClick={() => {
                const held = seatIds.length > 1 ? `Seats ${seatIds.join(", ")} are` : `Seat ${seatIds[0]} is`;
                setLeaving(`${held} booked for ${guest.name}.`);
              }}
            >
              Book {seatIds.length > 1 ? "these seats" : "this seat"}
            </button>
            <button type="button" className="ghost" onClick={() => { setNote(""); clearSeat(); }}>
              All seats
            </button>
          </div>
        ) : null}
      </aside> : null}
      {leaving && !navigating ? (
        <div className="booked-note" role="status">
          <p>Booked</p>
          <strong>{leaving}</strong>
        </div>
      ) : null}
      {navigating ? (
        <div className="booked-note is-loading" role="status">
          <span className="nav-spin" aria-hidden="true" />
          <strong>Navigating to home</strong>
        </div>
      ) : null}
    </main>
  );
}
