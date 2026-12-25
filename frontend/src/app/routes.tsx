import { createBrowserRouter } from "react-router";
import { requireRole, setRole } from "./data/auth";
import LandingPage from "./pages/LandingPage";
import StudentLoginPage from "./pages/auth/StudentLogin";
import VendorLoginPage from "./pages/auth/VendorLogin";
import RunnerLoginPage from "./pages/auth/RunnerLogin";
import StudentLayout from "./layouts/StudentLayout";
import VendorLayout from "./layouts/VendorLayout";
import RunnerLayout from "./layouts/RunnerLayout";
import StudentHome from "./pages/student/Home";
import StudentMenu from "./pages/student/Menu";
import StudentCheckout from "./pages/student/Checkout";
import StudentPayment from "./pages/student/Payment";
import StudentOrders from "./pages/student/Orders";
import StudentTracking from "./pages/student/Tracking";
import StudentChat from "./pages/student/Chat";
import StudentNotifications from "./pages/student/Notifications";
import VendorOrders from "./pages/vendor/Orders";
import VendorOrderDetails from "./pages/vendor/OrderDetails";
import VendorMenu from "./pages/vendor/Menu";
import VendorPrep from "./pages/vendor/Prep";
import VendorPayments from "./pages/vendor/Payments";
import RunnerDashboard from "./pages/runner/Dashboard";
import RunnerJobs from "./pages/runner/Jobs";
import RunnerNavigation from "./pages/runner/Navigation";
import RunnerDelivery from "./pages/runner/Delivery";
import RunnerChat from "./pages/runner/Chat";
import RunnerNotifications from "./pages/runner/Notifications";

export const router = createBrowserRouter([
  { path: "/", Component: LandingPage, loader: () => { setRole(null); return null; } }, // landing page = signed out

  // ── Login pages (no layout wrapper) ──────────────────────
  { path: "/student/login", Component: StudentLoginPage },
  { path: "/vendor/login",  Component: VendorLoginPage  },
  { path: "/runner/login",  Component: RunnerLoginPage  },

  // ── Student portal ────────────────────────────────────────
  {
    path: "/student",
    Component: StudentLayout,
    loader: () => requireRole("student"),
    children: [
      { index: true,              Component: StudentHome          },
      { path: "menu",             Component: StudentMenu          },
      { path: "checkout",         Component: StudentCheckout      },
      { path: "cart",             Component: StudentCheckout      },
      { path: "payment/:step",    Component: StudentPayment       },
      { path: "orders",           Component: StudentOrders        },
      { path: "tracking",         Component: StudentTracking      },
      { path: "chat",             Component: StudentChat          },
      { path: "notifications",    Component: StudentNotifications },
    ],
  },

  // ── Vendor portal ─────────────────────────────────────────
  {
    path: "/vendor",
    Component: VendorLayout,
    loader: () => requireRole("vendor"),
    children: [
      { index: true,  Component: VendorOrders   },
      { path: "orders/:id", Component: VendorOrderDetails },
      { path: "menu",     Component: VendorMenu     },
      { path: "prep",     Component: VendorPrep     },
      { path: "payments", Component: VendorPayments },
    ],
  },

  // ── Runner portal ─────────────────────────────────────────
  {
    path: "/runner",
    Component: RunnerLayout,
    loader: () => requireRole("runner"),
    children: [
      { index: true,          Component: RunnerDashboard  },
      { path: "jobs",         Component: RunnerJobs       },
      { path: "navigation",   Component: RunnerNavigation },
      { path: "delivery",     Component: RunnerDelivery   },
      { path: "chat",         Component: RunnerChat       },
      { path: "notifications", Component: RunnerNotifications },
    ],
  },
]);
