import os
from jinja2 import Environment, FileSystemLoader

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
TEMPLATES_DIR = os.path.join(BASE_DIR, "templates")


def generate_experiment(payload: dict, output_path: str):
    env = Environment(loader=FileSystemLoader(TEMPLATES_DIR))
    template = env.get_template("experiment_main.j2")

    context = {
        "dataset_path": payload["dataset_path"],
        "label": payload["label"],
        "positive_value": payload["positive_value"],
        "sensitive_features": payload.get("sensitive_features", []),
        "scaler": payload.get("scaler", "standard"),
        "models": payload["models"],
        "fairness_methods": payload["fairness_methods"],
        "metrics": payload["metrics"],
        "cv_folds": payload.get("cv_folds", 5),
        "tradeoff_strategy": payload.get("tradeoff_strategy", "mean"),
    }

    code = template.render(**context)

    with open(output_path, "w") as f:
        f.write(code)
