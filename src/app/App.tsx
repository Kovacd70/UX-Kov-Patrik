import { RouterProvider } from "react-router";
import { ReservationProvider } from "../context/ReservationContext";
import { router } from "./routes";

export default function App() {
  return (
    <ReservationProvider>
      <RouterProvider router={router} />
    </ReservationProvider>
  );
}
