import { createBrowserRouter } from "react-router";
import AppLayout from "../components/AppLayout";
import CompanionPage from "../pages/CompanionPage";
import ConfirmationPage from "../pages/ConfirmationPage";
import EventPage from "../pages/EventPage";
import LoginPage from "../pages/LoginPage";
import NotFoundPage from "../pages/NotFoundPage";
import RegistrationPage from "../pages/RegistrationPage";
import SeatMapPage from "../pages/SeatMapPage";
import SoldOutPage from "../pages/SoldOutPage";
import SummaryPage from "../pages/SummaryPage";
import VerificationFailedPage from "../pages/VerificationFailedPage";
import ViewerDetailsPage from "../pages/ViewerDetailsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: AppLayout,
    children: [
      { index: true, Component: EventPage },
      { path: "prihlasenie", Component: LoginPage },
      { path: "registracia", Component: RegistrationPage },
      { path: "plan-salu", Component: SeatMapPage },
      { path: "ponuka-sprievodu", Component: CompanionPage },
      { path: "udaje-divaka", Component: ViewerDetailsPage },
      { path: "overenie-zlyhalo", Component: VerificationFailedPage },
      { path: "zhrnutie", Component: SummaryPage },
      { path: "potvrdenie", Component: ConfirmationPage },
      { path: "vypredane", Component: SoldOutPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);
