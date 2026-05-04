import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import AiAssistantPage from "./pages/AiAssistantPage";
import CommunityPage from "./pages/CommunityPage";
import ProfilePage from "./pages/ProfilePage";
import QuestionDetailPage from "./pages/QuestionDetailPage";
import TranslatePage from "./pages/TranslatePage";

const rootRoute = createRootRoute();

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/ai" });
  },
});

const aiRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai",
  component: AiAssistantPage,
});

const communityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/community",
  component: CommunityPage,
});

const questionDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/community/$id",
  component: QuestionDetailPage,
});

const translateRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/translate",
  component: TranslatePage,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: ProfilePage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  aiRoute,
  communityRoute,
  questionDetailRoute,
  translateRoute,
  profileRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
