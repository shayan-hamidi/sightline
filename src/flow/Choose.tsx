import { Link } from "react-router";
import { placeList } from "../places/model";

export function Choose() {
  return (
    <main className="choose">
      <header className="choose-head">
        <p className="brand">Sightline</p>
        <h1>Choose the room. Then sit in it.</h1>
      </header>
      <div className="doors">
        {placeList.map((place, index) => (
          <Link key={place.id} to={`/${place.id}/details`} className={`door door-${place.id}`}>
            <span>
              0{index + 1} · {place.kicker}
            </span>
            <strong>{place.title}</strong>
            <em>{place.line}</em>
          </Link>
        ))}
      </div>
    </main>
  );
}
