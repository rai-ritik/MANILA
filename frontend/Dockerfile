# backend/Dockerfile
FROM python:3.11-slim

WORKDIR /app

# Optional: system deps for some ML libs
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN mkdir -p /app/data /app/results

EXPOSE 5000

CMD ["python", "run.py"]