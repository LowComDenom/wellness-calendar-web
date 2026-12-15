import { Routes, Route, Navigate, Outlet } from "react-router"

import useAccount from "./context/useAccount"
import Layout from "./screen/layout/Layout"
import Err404 from "./screen/layout/Err404"
import Login from "./screen/user/Login"
import Register from "./screen/user/Register"
import Landing from "./screen/Landing"
import Calendar from "./screen/calendar/Calendar"
import Timeline from "./screen/timeline/Timeline"
import Search from "./screen/search/Search"

/**
 * Route guard that renders nested routes when authenticated or redirects to `/login`.
 *
 * @returns {import('react').JSX.Element} Nested route outlet or redirect element.
 */
function RequiresAuth() {
  const { token } = useAccount()
  return token ? <Outlet /> : <Navigate to='/login' replace />
}

/**
 * Root application component defining public and protected client-side routes.
 *
 * @returns {import('react').JSX.Element} Router tree.
 */
function App() {
  return (
    <Routes>
      <Route element={<Layout/>}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<RequiresAuth />}>
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/timeline" element={<Timeline />} />
          <Route path="/search" element={<Search />} />
        </Route>
        <Route path="*" element={<Err404 />} />
      </Route>
    </Routes>
  );
}
export default App;
