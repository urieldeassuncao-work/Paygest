import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Payments from "./pages/Payments";

function App() {
  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Payments />
        </main>
      </div>
    </div>
  );
}

export default App;
