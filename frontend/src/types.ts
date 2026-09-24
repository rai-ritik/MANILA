export type ExperimentPayload = {
  dataset_path: string;
  label: string;
  positive_value: string | number;
  sensitive_features: string[];
  scaler: "standard" | "minmax";
  models: string[];
  fairness_methods: string[];
  metrics: string[];
  cv_folds: number;
  tradeoff_strategy: "mean" | "weighted" | "pareto";
};

export type ExperimentStatusResponse = {
  status: "PENDING" | "RUNNING" | "SUCCESS" | "FAILURE";
  task_id: string;
  progress?: number;
  result?: any;
  error?: string;
};

export type ExperimentListItem = {
  task_id: string;
};