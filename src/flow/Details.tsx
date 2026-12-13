import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { Navigate, useNavigate, useParams } from "react-router";
import { z } from "zod";
import { useBooking } from "../booking/store";
import { isPlaceId, places, type PlaceId, type PlaceModel } from "../places/model";
import { BackLink, HomeMark } from "./nav";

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

const parties = [
  ["1", "1 seat"],
  ["2", "2 seats together"],
  ["3", "3 seats together"],
  ["4", "4 seats together"],
] as const;

function PartyMenu({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const current = parties.find(([item]) => item === value)?.[1] ?? "1 seat";

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={open ? "party is-open" : "party"} ref={root}>
      <button
        type="button"
        className="party-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((next) => !next)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          const index = Math.max(0, parties.findIndex(([item]) => item === value));
          const step = event.key === "ArrowDown" ? 1 : -1;
          const next = parties[(index + step + parties.length) % parties.length];
          if (next) onChange(next[0]);
          setOpen(true);
        }}
      >
        {current}
        <i aria-hidden="true" />
      </button>
      {open ? (
        <ul className="party-menu" role="listbox">
          {parties.map(([item, label]) => (
            <li key={item}>
              <button
                type="button"
                role="option"
                aria-selected={item === value}
                className={item === value ? "is-on" : ""}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onChange(item);
                  setOpen(false);
                }}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

const resolverFor = (id: PlaceId): Resolver<Fields> => {
  if (id === "stadium") return zodResolver(stadiumSchema) as unknown as Resolver<Fields>;
  return zodResolver(cinemaSchema) as unknown as Resolver<Fields>;
};

function PlaceForm({ place }: { place: PlaceModel }) {
  const navigate = useNavigate();
  const { guest, saveGuest } = useBooking();
  const remembered = guest?.place === place.id ? guest : null;
  const form = useForm<Fields>({
    resolver: resolverFor(place.id),
    defaultValues: {
      name: remembered?.name ?? "",
      email: remembered?.email ?? "",
      detail: remembered?.detail ?? (place.id === "stadium" ? "1" : "Any seat"),
    },
  });
  const access = form.watch("detail");

  const error = (key: keyof Fields) => form.formState.errors[key]?.message;

  return (
    <main className={`sheet sheet-${place.id}`}>
      <header className="sheet-top">
        <div className="sheet-nav">
          <HomeMark />
          <BackLink to="/" />
        </div>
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
            <div className="wide party-field">
              <span>Party</span>
              <PartyMenu
                value={form.watch("detail")}
                onChange={(value) => form.setValue("detail", value, { shouldValidate: true })}
              />
              <input type="hidden" {...form.register("detail")} />
              {error("detail") ? <small>{error("detail")}</small> : null}
            </div>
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
            <div className="access" role="radiogroup" aria-label="Access">
              {(
                [
                  ["Any seat", "Anywhere in the house"],
                  ["Step-free seat", "Front row, no steps"],
                ] as const
              ).map(([value, hint]) => (
                <label key={value} className={access === value ? "is-on" : ""}>
                  <input type="radio" value={value} {...form.register("detail")} />
                  <strong>{value === "Step-free seat" ? "Step-free" : "Any seat"}</strong>
                  <span>{hint}</span>
                </label>
              ))}
            </div>
            {error("detail") ? <small>{error("detail")}</small> : null}
          </>
        ) : null}
        <button type="submit">Continue to seats</button>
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
