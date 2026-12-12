import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { z } from "zod";
import { useBooking } from "../booking/store";
import { isPlaceId, places, type PlaceId, type PlaceModel } from "../places/model";

type Fields = { name: string; email: string; detail: string };

const stadiumSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: z.string().trim().email("Enter a real email"),
  detail: z.string().trim().min(1, "Choose how many seats you need"),
});

const cinemaSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: z.string().trim().email("Enter a real email"),
  detail: z.string().trim().min(2, "Say if you need a step-free seat"),
});

const resolverFor = (id: PlaceId): Resolver<Fields> => {
  if (id === "stadium") return zodResolver(stadiumSchema) as unknown as Resolver<Fields>;
  return zodResolver(cinemaSchema) as unknown as Resolver<Fields>;
};

function PlaceForm({ place }: { place: PlaceModel }) {
  const navigate = useNavigate();
  const { saveGuest } = useBooking();
  const form = useForm<Fields>({
    resolver: resolverFor(place.id),
    defaultValues: { name: "", email: "", detail: place.id === "stadium" ? "1" : "" },
  });

  const error = (key: keyof Fields) => form.formState.errors[key]?.message;

  return (
    <main className={`sheet sheet-${place.id}`}>
      <header className="sheet-top">
        <Link to="/">Sightline</Link>
        <p>2 / 3 · {place.title}</p>
      </header>
      <form
        className={`guest-form guest-${place.id}`}
        onSubmit={form.handleSubmit((values) => {
          saveGuest({
            place: place.id,
            name: values.name,
            email: values.email,
            detail: values.detail,
          });
          navigate(`/${place.id}/seats`);
        })}
      >
        <p className="kicker">{place.kicker}</p>
        <h1>{place.title}</h1>
        <p className="ticket">{place.ticket}</p>
        {place.id === "stadium" ? (
          <div className="split">
            <label>
              Name
              <input {...form.register("name")} autoComplete="name" />
              {error("name") ? <small>{error("name")}</small> : null}
            </label>
            <label>
              Email
              <input {...form.register("email")} type="email" autoComplete="email" />
              {error("email") ? <small>{error("email")}</small> : null}
            </label>
            <label className="wide">
              Party
              <select {...form.register("detail")}>
                <option value="1">1 seat</option>
                <option value="2">2 seats together</option>
                <option value="3">3 seats together</option>
                <option value="4">4 seats together</option>
              </select>
              {error("detail") ? <small>{error("detail")}</small> : null}
            </label>
          </div>
        ) : null}
        {place.id === "cinema" ? (
          <>
            <label>
              Name
              <input {...form.register("name")} autoComplete="name" />
              {error("name") ? <small>{error("name")}</small> : null}
            </label>
            <label>
              Email
              <input {...form.register("email")} type="email" autoComplete="email" />
              {error("email") ? <small>{error("email")}</small> : null}
            </label>
            <fieldset>
              <legend>Access</legend>
              <label className="check">
                <input type="radio" value="Any seat" {...form.register("detail")} />
                Any seat
              </label>
              <label className="check">
                <input type="radio" value="Step-free seat" {...form.register("detail")} />
                Step-free seat
              </label>
              {error("detail") ? <small>{error("detail")}</small> : null}
            </fieldset>
          </>
        ) : null}
        <button type="submit">Choose a seat</button>
      </form>
    </main>
  );
}

export function Details() {
  const { place: placeParam } = useParams();
  const place = isPlaceId(placeParam) ? places[placeParam] : null;
  if (!place) return <Navigate to="/" replace />;
  return <PlaceForm key={place.id} place={place} />;
}
