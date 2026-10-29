import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Features from "./components/Features";

function App() {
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

export default App;