import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { HostLayout } from "./components/HostLayout";
import { HomePage } from "./components/HomePage";
import { ExplorePage } from "./components/ExplorePage";
import { PropertyDetail } from "./components/PropertyDetail";
import { Checkout } from "./components/Checkout";
import { HostDashboard } from "./components/HostDashboard";
import { HostCalendar } from "./components/HostCalendar";
import { ListingWizard } from "./components/ListingWizard";
import { Login } from "./components/Login";
import { Register } from "./components/Register";
import { PaymentSuccess } from "./components/PaymentSuccess";
import { PaymentCancel } from "./components/PaymentCancel";
import { MyTrips } from "./components/MyTrips";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: HomePage },
      { path: "explore", Component: ExplorePage },
      { path: "property/:id", Component: PropertyDetail },
      { path: "checkout", Component: Checkout },
      { path: "login", Component: Login },
      { path: "register", Component: Register },
      { path: "payment/success", Component: PaymentSuccess },
      { path: "payment/cancel", Component: PaymentCancel },
      { path: "bookings", Component: MyTrips },
    ],
  },
  {
    path: "/host",
    Component: HostLayout,
    children: [
      { index: true, Component: HostDashboard },
      { path: "dashboard", Component: HostDashboard },
      { path: "calendar", Component: HostCalendar },
      { path: "listings/new", Component: ListingWizard },
    ],
  },
]);
