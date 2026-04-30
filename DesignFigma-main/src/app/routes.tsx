import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { HostLayout } from "./components/HostLayout";
import { HomePage } from "./components/HomePage";
import { PropertyDetail } from "./components/PropertyDetail";
import { Checkout } from "./components/Checkout";
import { HostDashboard } from "./components/HostDashboard";
import { HostCalendar } from "./components/HostCalendar";
import { ListingWizard } from "./components/ListingWizard";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: HomePage },
      { path: "property/:id", Component: PropertyDetail },
      { path: "checkout", Component: Checkout },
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
