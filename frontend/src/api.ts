import axios from "axios";
import { ExperimentPayload, ExperimentStatusResponse, ExperimentListItem } from "./types";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const api = axios.create({ baseURL: API_BASE });

export async function createExperiment(payload: ExperimentPayload) {
  const res = await api.post<{ task_id: string }>("/api/experiments", payload);
  return res.data;
}

export async function getExperimentStatus(taskId: string) {
  const res = await api.get<ExperimentStatusResponse>(`/api/experiments/${taskId}/status`);
  return res.data;
}

export async function listExperiments() {
  const res = await api.get<{ experiments: ExperimentListItem[] }>("/api/experiments");
  return res.data.experiments;
}

export async function downloadResult(taskId: string) {
  const res = await api.get(`/api/experiments/${taskId}/result`, {
    responseType: "blob",
  });
  return res.data;
}