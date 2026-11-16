import EnTeteDashboard from "../components/dashboard/EnTeteDashboard";

export default function Dashboard() {
  return (
    <main className="min-h-screen bg-mineral">
      <EnTeteDashboard />

      <div className="mx-auto w-full max-w-6xl px-6 pb-10">
        {/* Les sections suivantes du dashboard viendront ici, page par page */}
      </div>
    </main>
  );
}