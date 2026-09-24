import { useQuery } from "@tanstack/react-query";
import { listExperiments } from "../api";
import ExperimentStatus from "./ExperimentStatus";

export default function ExperimentList() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["experiments"],
    queryFn: listExperiments,
    refetchInterval: 5000,
  });

  if (isLoading) return <p className="text-sm text-gray-600">Loading...</p>;
  if (error) return <p className="text-sm text-red-600">Error loading experiments</p>;
  if (!data || data.length === 0) {
    return (
      <div className="text-sm text-gray-600">
        No experiments yet. Create one from the form.
        <button
          onClick={() => refetch()}
          className="ml-2 text-blue-600 hover:underline"
        >
          Refresh
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {data.map((exp) => (
        <div key={exp.task_id} className="border rounded p-3">
          <p className="text-sm font-mono mb-2">{exp.task_id}</p>
          <ExperimentStatus taskId={exp.task_id} />
        </div>
      ))}
    </div>
  );
}