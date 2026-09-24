import os
from flask import Flask
from celery import Celery


def create_app():
    app = Flask(__name__)

    app.config["CELERY_BROKER_URL"] = os.getenv(
        "CELERY_BROKER_URL", "amqp://guest:guest@rabbitmq:5672//"
    )
    app.config["RESULT_BACKEND"] = os.getenv(
        "RESULT_BACKEND", "redis://redis:6379/0"
    )

    celery = Celery(app.import_name, broker=app.config["CELERY_BROKER_URL"])
    celery.conf.update(app.config)

    from app.routes import bp

    app.register_blueprint(bp, url_prefix="/api")

    return app, celery
