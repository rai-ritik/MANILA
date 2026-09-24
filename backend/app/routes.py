from flask import Blueprint, request, jsonify, current_app, send_file
import os

bp = Blueprint("api", __name__)


@bp.route("/experiments", methods=["POST"])
def create_experiment():
    payload = request.get_json()
    if not payload:
        return jsonify({"error": "Invalid JSON"}), 400

    required = ["dataset_path", "label", "positive_value", "models", "fairness_methods", "metrics"]
    for field in required:
        if field not in payload:
            return jsonify({"error": f"Missing field: {field}"}), 400

    from app.tasks import run_experiment
    task = run_experiment.delay(payload)
    return jsonify({"task_id": task.id}), 202


@bp.route("/experiments", methods=["GET"])
def list_experiments():
    results_dir = os.path.join(os.path.dirname(__file__), "..", "results")
    experiments = []
    if os.path.exists(results_dir):
        for name in os.listdir(results_dir):
            experiments.append({"task_id": name})
    return jsonify({"experiments": experiments})


@bp.route("/experiments/<task_id>/status", methods=["GET"])
def get_status(task_id):
    celery = current_app.extensions["celery"]
    res = celery.AsyncResult(task_id)

    if res.state == "PENDING":
        return jsonify({"status": "PENDING", "task_id": task_id})
    elif res.state == "STARTED":
        info = res.info if isinstance(res.info, dict) else {}
        return jsonify({"status": "RUNNING", "task_id": task_id, "progress": info.get("progress", 0)})
    elif res.state == "SUCCESS":
        return jsonify({"status": "SUCCESS", "task_id": task_id, "result": res.result})
    elif res.state == "FAILURE":
        return jsonify({"status": "FAILURE", "task_id": task_id, "error": str(res.info)}), 500
    else:
        return jsonify({"status": res.state, "task_id": task_id})


@bp.route("/experiments/<task_id>/result", methods=["GET"])
def get_result(task_id):
    celery = current_app.extensions["celery"]
    res = celery.AsyncResult(task_id)

    if res.state != "SUCCESS":
        return jsonify({"error": "Result not ready"}), 404

    result = res.result
    if not isinstance(result, dict):
        return jsonify({"error": "Invalid result format"}), 500

    metrics_path = result.get("metrics_csv")
    if metrics_path and os.path.exists(metrics_path):
        return send_file(metrics_path, as_attachment=True)

    return jsonify(result)
