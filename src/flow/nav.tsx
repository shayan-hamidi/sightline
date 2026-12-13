import { Link } from "react-router";
import { useBooking } from "../booking/store";

export function HomeMark() {
  const { reset } = useBooking();
  return (
    <Link to="/" className="home" onClick={reset}>
      <span aria-hidden="true" />
      Sightline
    </Link>
  );
}

export function BackLink({ to }: { to: string }) {
  return (
    <Link to={to} className="back">
      Back
    </Link>
  );
}
