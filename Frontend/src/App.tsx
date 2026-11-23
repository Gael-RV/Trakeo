
import { Navigate, Route, Routes } from "react-router-dom";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Features from "./components/Features";
import Guide from "./components/Guide";
import APropos from "./components/APropos";
import Footer from "./components/Footer";
import RetourEnHaut from "./components/RetourEnHaut";
import RouteProtegee from "./components/RouteProtegee";

import Connexion from "./pages/Connexion";
import MotDePasseOublie from "./pages/MotDePasseOublie";
import ReinitialiserMotDePasse from "./pages/ReinitialiserMotDePasse";
import CreerMotDePasse from "./pages/CreerMotDePasse";
import Dashboard from "./pages/Dashboard";

function Accueil() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Guide />
        <APropos />
      </main>
      <Footer />
      <RetourEnHaut />
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Accueil />} />

      <Route path="/login" element={<Connexion />} />

      <Route
        path="/dashboard"
        element={
          <RouteProtegee>
            <Dashboard />
          </RouteProtegee>
        }
      />

      <Route
        path="/mot-de-passe-oublie"
        element={<MotDePasseOublie />}
      />

      <Route
        path="/reinitialiser-mot-de-passe"
        element={<ReinitialiserMotDePasse />}
      />

      <Route
        path="/creer-mot-de-passe"
        element={<CreerMotDePasse />}
      />
      <Route path="/activer-compte" element={<CreerMotDePasse />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
