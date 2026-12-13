import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { PlaceId } from "../places/model";

export type Guest = {
  place: PlaceId;
  name: string;
  email: string;
  detail: string;
};

type BookingState = {
  guest: Guest | null;
  seatIds: string[];
  booked: boolean;
  notice: string | null;
  saveGuest: (guest: Guest) => void;
  saveSeats: (seatIds: string[]) => void;
  clearSeat: () => void;
  confirm: () => void;
  finish: (message: string) => void;
  dismiss: () => void;
  reset: () => void;
};

const BookingContext = createContext<BookingState | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [guest, setGuest] = useState<Guest | null>(null);
  const [seatIds, setSeatIds] = useState<string[]>([]);
  const [booked, setBooked] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const value = useMemo<BookingState>(
    () => ({
      guest,
      seatIds,
      booked,
      notice,
      saveGuest: (next) => {
        setGuest(next);
        setSeatIds([]);
        setBooked(false);
      },
      saveSeats: (next) => {
        setSeatIds(next);
        setBooked(false);
      },
      clearSeat: () => {
        setSeatIds([]);
        setBooked(false);
      },
      confirm: () => setBooked(true),
      finish: (message) => {
        setNotice(message);
        setGuest(null);
        setSeatIds([]);
        setBooked(false);
      },
      dismiss: () => setNotice(null),
      reset: () => {
        setGuest(null);
        setSeatIds([]);
        setBooked(false);
      },
    }),
    [guest, seatIds, booked, notice],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const value = useContext(BookingContext);
  if (!value) throw new Error("BookingProvider is missing");
  return value;
}
