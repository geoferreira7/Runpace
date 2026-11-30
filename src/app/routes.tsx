import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { CreateTrack } from "./pages/CreateTrack";
import { Tracks } from "./pages/Tracks";
import { TrackDetail } from "./pages/TrackDetail";
import { Challenges } from "./pages/Challenges";
import { Profile } from "./pages/Profile";
import { RunningSession } from "./pages/RunningSession";
import { RunCompleted } from "./pages/RunCompleted";
import { RunHistory } from "./pages/RunHistory";
import { Chat } from "./pages/Chat";
import { Register } from "./pages/Register";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "criar-pista", Component: CreateTrack },
      { path: "pistas", Component: Tracks },
      { path: "pistas/:id", Component: TrackDetail },
      { path: "desafios", Component: Challenges },
      { path: "chat", Component: Chat },
      { path: "chat/:roomId", Component: Chat },
      { path: "perfil", Component: Profile },
      { path: "cadastro", Component: Register },
      { path: "correr/:id", Component: RunningSession },
      { path: "corrida-concluida/:id", Component: RunCompleted },
      { path: "historico", Component: RunHistory }
    ],
  },
]);
