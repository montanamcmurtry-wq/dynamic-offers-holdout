import { createBrowserRouter } from "react-router";
import { PlatformLayout } from "./components/PlatformLayout";
import { FullscreenLayout } from "./components/FullscreenLayout";
import { Home } from "./pages/Home";
import { Offers } from "./pages/Offers";
import { OfferSetDetail } from "./pages/Offers/OfferSetDetail";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: PlatformLayout,
    children: [
      { index: true, Component: Home },
      { path: "offers", Component: Offers },
      { path: "offers/:id", Component: OfferSetDetail },
    ],
  },
  {
    Component: FullscreenLayout,
    children: [
      // Add fullscreen routes here
    ],
  },
], { basename: import.meta.env.BASE_URL });
