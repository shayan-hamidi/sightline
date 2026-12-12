import { Canvas } from "@react-three/fiber";
import { useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import * as THREE from "three";
import { useBooking } from "../booking/store";
import { isPlaceId, places, type Seat } from "../places/model";
import { Hall } from "../scene/Hall";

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
  const { guest, seatIds, saveSeats, clearSeat } = useBooking();
  const [note, setNote] = useState("");
  const place = isPlaceId(placeParam) ? places[placeParam] : null;

  if (!place) return <Navigate to="/" replace />;
  if (!guest || guest.place !== place.id) return <Navigate to={`/${place.id}/details`} replace />;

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
        <Link to="/" className="hall-brand">Sightline</Link>
        <div className="hall-title">
          <span>{place.kicker}</span>
          <strong>{place.title}</strong>
        </div>
        <p className="hall-guest">{guest.name}</p>
      </header>
      <Canvas
        shadows
        dpr={[1, 1.75]}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        camera={{ position: place.overview.position, fov: 40, near: 0.08, far: 80 }}
        className="hall-canvas"
      >
        <Hall place={place} selectedIds={seatIds} blocked={blocked} onPick={onPick} />
      </Canvas>
      <aside className={seat ? "hall-dock" : "hall-dock is-waiting"}>
        <p className="dock-title">{label}</p>
        <p className="quiet">
          {seat
            ? `You are looking at ${place.stageName} from ${seat.id}.`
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
        <button type="button" onClick={() => { setNote(""); clearSeat(); }} disabled={!seat}>
          Back to the room
        </button>
      </aside>
    </main>
  );
}
