import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Layout from "./components/Layout.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import Accounts from "./pages/Accounts.tsx";
import Scheduler from "./pages/Scheduler.tsx";
import AIComposer from "./pages/AIComposer.tsx";
import {Toaster} from "react-hot-toast";

export default function App() {
    return (
        <>
            <Toaster position={"top-right"} />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route element={<Layout />} >
                    <Route path={"/dashboard"} element={<Dashboard />}/>
                    <Route path={"/accounts"} element={<Accounts />}/>
                    <Route path={"/schedule"} element={<Scheduler />}/>
                    <Route path={"/ai-composer"} element={<AIComposer />}/>
                </Route>
            </Routes>
        </>
    );
}
