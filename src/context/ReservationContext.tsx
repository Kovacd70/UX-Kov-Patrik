import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { formatSeatLabel } from "../data/reservation";

type UserMode = "initial" | "logged-in" | "guest";
export type VerificationStatus = "unverified" | "verified" | "without-discount";
export type ViewerDetails = {
  fullName: string;
  email: string;
  cardNumber: string;
  cardExpiry: string;
};

type ReservationContextValue = {
  date: string;
  setDate: (date: string) => void;
  userMode: UserMode;
  setUserMode: (mode: UserMode) => void;
  loggedIn: boolean;
  selectedSeat: string | null;
  setSelectedSeat: (seat: string | null) => void;
  companionSeat: string | null;
  setCompanionSeat: (seat: string | null) => void;
  verificationFailedOnce: boolean;
  setVerificationFailedOnce: (failed: boolean) => void;
  verificationStatus: VerificationStatus;
  setVerificationStatus: (status: VerificationStatus) => void;
  viewerDetails: ViewerDetails;
  setViewerDetails: (details: ViewerDetails) => void;
  selectionText: string;
};

const ReservationContext = createContext<ReservationContextValue | null>(null);

export function ReservationProvider({ children }: { children: ReactNode }) {
  const [date, setStoredDate] = useState("");
  const [userMode, setUserMode] = useState<UserMode>("initial");
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
  const [companionSeat, setCompanionSeat] = useState<string | null>(null);
  const [verificationFailedOnce, setVerificationFailedOnce] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>("unverified");
  const [viewerDetails, setViewerDetails] = useState<ViewerDetails>({
    fullName: "",
    email: "",
    cardNumber: "",
    cardExpiry: "",
  });

  const setDate = (nextDate: string) => {
    if (nextDate === date) return;
    setStoredDate(nextDate);
    setSelectedSeat(null);
    setCompanionSeat(null);
    setVerificationStatus("unverified");
  };

  const value = useMemo(
    () => ({
      date,
      setDate,
      userMode,
      setUserMode,
      loggedIn: userMode === "logged-in",
      selectedSeat,
      setSelectedSeat,
      companionSeat,
      setCompanionSeat,
      verificationFailedOnce,
      setVerificationFailedOnce,
      verificationStatus,
      setVerificationStatus,
      viewerDetails,
      setViewerDetails,
      selectionText: [selectedSeat, companionSeat]
        .filter(Boolean)
        .map((seat) => formatSeatLabel(seat as string))
        .join(" + "),
    }),
    [
      companionSeat,
      date,
      selectedSeat,
      userMode,
      verificationFailedOnce,
      verificationStatus,
      viewerDetails,
    ],
  );

  return <ReservationContext.Provider value={value}>{children}</ReservationContext.Provider>;
}

export function useReservation() {
  const context = useContext(ReservationContext);
  if (!context) {
    throw new Error("useReservation must be used inside ReservationProvider");
  }
  return context;
}
