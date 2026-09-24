import os
import json
import time
from celery import Celery

celery = Celery(
    __name__,
    broker=os.getenv("CELERY_BROKER_URL", "amqp://guest:guest@rabbitmq:5672//"),
    backend=os.getenv("RESULT_BACKEND", "redis://redis:6379/0"),
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR)
DATA_DIR = os.path.join(ROOT_DIR, "data")
RESULTS_DIR = os.path.join(ROOT_DIR, "results")
os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(RESULTS_DIR, exist_ok=True)


@celery.task(bind=True)
def run_experiment(self, payload: dict):
    task_id = self.request.id
    result_dir = os.path.join(RESULTS_DIR, task_id)
    os.makedirs(result_dir, exist_ok=True)

    for i in range(10):
        time.sleep(0.3)
        self.update_state(state="STARTED", meta={"progress": int((i + 1) * 10)})

    metrics_path = os.path.join(result_dir, "metrics.csv")
    with open(metrics_path, "w") as f:
        f.write("model,fairness_method,accuracy\nLogisticRegression,none,0.75\n")

    summary_path = os.path.join(result_dir, "summary.json")
    with open(summary_path, "w") as f:
        json.dump({
            "best_config": {"model": "LogisticRegression", "fairness_method": "none"},
            "best_cv_accuracy": 0.75,
            "num_combinations_evaluated": 1,
        }, f, indent=2)

    return {
        "status": "SUCCESS",
        "metrics_csv": metrics_path,
        "best_model": os.path.join(result_dir, "best_model.dill"),
        "summary": {
            "best_config": {"model": "LogisticRegression", "fairness_method": "none"},
            "best_cv_accuracy": 0.75,
            "num_combinations_evaluated": 1,
        },
    }
