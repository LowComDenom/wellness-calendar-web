import { Routes, Route, Navigate, Outlet } from "react-router"

import useAccount from "./context/useAccount"
import Layout from "./screen/layout/Layout"
import Err404 from "./screen/layout/Err404"
import Login from "./screen/user/Login"
import Register from "./screen/user/Register"
import Landing from "./screen/Landing"
import Calendar from "./screen/calendar/Calendar"

function RequiresAuth() {
  const { token } = useAccount()
  return token ? <Outlet /> : <Navigate to='/login' replace />
}

function App() {
  return (
    <Routes>
      <Route element={<Layout/>}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<RequiresAuth />}>
          <Route path="/calendar" element={<Calendar />} />          
        </Route>
        <Route path="*" element={<Err404 />} />
      </Route>
    </Routes>
  );
}
export default App;
