import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { createExperiment } from "../api";
import { ExperimentPayload } from "../types";

const DEFAULT_PAYLOAD: ExperimentPayload = {
  dataset_path: "adult.csv",
  label: "income",
  positive_value: 1,
  sensitive_features: ["sex", "race"],
  scaler: "standard",
  models: ["LogisticRegression", "RandomForest"],
  fairness_methods: ["none"],
  metrics: ["accuracy", "balanced_accuracy"],
  cv_folds: 5,
  tradeoff_strategy: "mean",
};

export default function ExperimentForm() {
  const [payload, setPayload] = useState<ExperimentPayload>(DEFAULT_PAYLOAD);
  const [message, setMessage] = useState<string>("");

  const mutation = useMutation({
    mutationFn: createExperiment,
    onSuccess: (data) => {
      setMessage(`Experiment created: ${data.task_id}`);
    },
    onError: (err: any) => {
      setMessage(`Error: ${err.message}`);
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    mutation.mutate(payload);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-sm font-medium">Dataset path</label>
        <input
          className="w-full border rounded px-2 py-1"
          value={payload.dataset_path}
          onChange={(e) =>
            setPayload({ ...payload, dataset_path: e.target.value })
          }
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium">Label column</label>
          <input
            className="w-full border rounded px-2 py-1"
            value={payload.label}
            onChange={(e) =>
              setPayload({ ...payload, label: e.target.value })
            }
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Positive value</label>
          <input
            className="w-full border rounded px-2 py-1"
            value={String(payload.positive_value)}
            onChange={(e) =>
              setPayload({ ...payload, positive_value: e.target.value })
            }
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">Models (comma-separated)</label>
        <input
          className="w-full border rounded px-2 py-1"
          value={payload.models.join(", ")}
          onChange={(e) =>
            setPayload({
              ...payload,
              models: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
            })
          }
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Fairness methods (comma-separated)</label>
        <input
          className="w-full border rounded px-2 py-1"
          value={payload.fairness_methods.join(", ")}
          onChange={(e) =>
            setPayload({
              ...payload,
              fairness_methods: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
            })
          }
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium">CV folds</label>
          <input
            type="number"
            className="w-full border rounded px-2 py-1"
            value={payload.cv_folds}
            onChange={(e) =>
              setPayload({ ...payload, cv_folds: Number(e.target.value) })
            }
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Trade-off strategy</label>
          <select
            className="w-full border rounded px-2 py-1"
            value={payload.tradeoff_strategy}
            onChange={(e) =>
              setPayload({
                ...payload,
                tradeoff_strategy: e.target.value as any,
              })
            }
          >
            <option value="mean">Mean</option>
            <option value="weighted">Weighted</option>
            <option value="pareto">Pareto</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={mutation.isPending}
        className="w-full bg-blue-600 text-white rounded px-3 py-2 hover:bg-blue-700 disabled:opacity-50"
      >
        {mutation.isPending ? "Creating..." : "Create experiment"}
      </button>

      {message && (
        <p className="text-sm text-gray-700">{message}</p>
      )}
    </form>
  );
}