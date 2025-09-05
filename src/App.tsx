import { Routes, Route } from "react-router";
import { Link } from "react-router";
import Profile from "./features/settings/pages/Profile";
import Login from "./features/auth/pages/Login";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<div>
        <Link to="profile">Profile</Link>
      </div>} />
      <Route path="profile" element={<Profile />} />
      <Route path="login" element={<Login />} />
    </Routes>
  );
};

export default App