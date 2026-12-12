import { BrowserRouter, Route, Routes } from "react-router";
import { BookingProvider } from "./booking/store";
import { Choose } from "./flow/Choose";
import { Details } from "./flow/Details";
import { SeatHall } from "./flow/SeatHall";

export function App() {
  return (
    <BookingProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Choose />} />
          <Route path="/:place/details" element={<Details />} />
          <Route path="/:place/seats" element={<SeatHall />} />
        </Routes>
      </BrowserRouter>
    </BookingProvider>
  );
}
