import { Link } from "react-router";
import { useBooking } from "../booking/store";
import { placeList } from "../places/model";
import { HomeMark } from "./nav";

export function Choose() {
  const { notice, dismiss } = useBooking();
  return (
    <main className="choose">
      <header className="choose-head">
        <HomeMark />
        <h1>Choose the room. Then sit in it.</h1>
      </header>
      {notice ? (
        <p className="success" role="status">
          {notice}
          <button type="button" onClick={dismiss}>Close</button>
        </p>
      ) : null}
      <div className="doors">
        {placeList.map((place, index) => (
          <Link key={place.id} to={`/${place.id}/details`} className={`door door-${place.id}`} onClick={dismiss}>
            <span>
              0{index + 1} · {place.kicker}
            </span>
            <strong>{place.title}</strong>
            <em>{place.line}</em>
            {place.id === "cinema" ? <small className="door-credit">Photo: Eden, Janine and Jim</small> : null}
          </Link>
        ))}
      </div>
    </main>
  );
}
