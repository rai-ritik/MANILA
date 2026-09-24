import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ExperimentForm from "./components/ExperimentForm";
import ExperimentList from "./components/ExperimentList";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <h1 className="text-xl font-semibold">MANILA Clone</h1>
            <p className="text-sm text-gray-600">Low-code ML fairness benchmarking</p>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 py-6 grid gap-6 md:grid-cols-2">
          <section className="bg-white rounded-lg shadow p-4">
            <h2 className="text-lg font-medium mb-4">New Experiment</h2>
            <ExperimentForm />
          </section>

          <section className="bg-white rounded-lg shadow p-4">
            <h2 className="text-lg font-medium mb-4">Experiments</h2>
            <ExperimentList />
          </section>
        </main>
      </div>
    </QueryClientProvider>
  );
}

export default App;