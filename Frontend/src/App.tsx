import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Features from "./components/Features";
import Connexion from "./pages/Connexion";

function Accueil() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <section id="guide" className="grid min-h-screen place-items-center">
          <p className="text-muted">Guide (à venir)</p>
        </section>
      </main>
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Accueil />} />
      <Route path="/login" element={<Connexion />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;