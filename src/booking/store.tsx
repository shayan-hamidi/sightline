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
  saveGuest: (guest: Guest) => void;
  saveSeats: (seatIds: string[]) => void;
  clearSeat: () => void;
};

const BookingContext = createContext<BookingState | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [guest, setGuest] = useState<Guest | null>(null);
  const [seatIds, setSeatIds] = useState<string[]>([]);

  const value = useMemo<BookingState>(
    () => ({
      guest,
      seatIds,
      saveGuest: (next) => {
        setGuest(next);
        setSeatIds([]);
      },
      saveSeats: setSeatIds,
      clearSeat: () => setSeatIds([]),
    }),
    [guest, seatIds],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const value = useContext(BookingContext);
  if (!value) throw new Error("BookingProvider is missing");
  return value;
}
