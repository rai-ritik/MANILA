import { useQuery } from "@tanstack/react-query";
import { getExperimentStatus } from "../api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function ExperimentStatus({ taskId }: { taskId: string }) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["experiment-status", taskId],
    queryFn: () => getExperimentStatus(taskId),
    refetchInterval: (q) => {
      const state = q.state.data?.status;
      if (state === "SUCCESS" || state === "FAILURE") return false;
      return 2000;
    },
  });

  if (isLoading) return <p className="text-sm text-gray-600">Loading status...</p>;
  if (error) return <p className="text-sm text-red-600">Error loading status</p>;
  if (!data) return null;

  const { status, progress, result } = data;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span
          className={
            "text-xs px-2 py-0.5 rounded " +
            (status === "SUCCESS"
              ? "bg-green-100 text-green-800"
              : status === "FAILURE"
              ? "bg-red-100 text-red-800"
              : "bg-blue-100 text-blue-800")
          }
        >
          {status}
        </span>
        {status === "RUNNING" && (
          <span className="text-xs text-gray-600">{progress ?? 0}%</span>
        )}
        <button
          onClick={() => refetch()}
          className="text-xs text-blue-600 hover:underline"
        >
          Refresh
        </button>
      </div>

      {status === "RUNNING" && (
        <div className="w-full bg-gray-200 rounded h-2">
          <div
            className="bg-blue-600 h-2 rounded"
            style={{ width: `${progress ?? 0}%` }}
          />
        </div>
      )}

      {status === "SUCCESS" && result?.summary && (
        <div className="text-xs text-gray-700 space-y-1">
          <p>Best config: {JSON.stringify(result.summary.best_config)}</p>
          <p>Best CV accuracy: {result.summary.best_cv_accuracy?.toFixed(3)}</p>
          <p>Combinations evaluated: {result.summary.num_combinations_evaluated}</p>

          {result.summary.metrics_chart_data && (
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={result.summary.metrics_chart_data}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="accuracy" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {status === "FAILURE" && (
        <p className="text-xs text-red-600">{result?.error || "Unknown error"}</p>
      )}
    </div>
  );
}