from pathlib import Path
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    f1_score,
    classification_report,
    confusion_matrix
)

# --------------------------------------------------
# 1. Load data
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parents[2]

DATA_PATH = (
    BASE_DIR
    / "downloads"
    / "data_multiclass"
    / "drug_proc.csv"
)

TARGET = "y"

df = pd.read_csv(DATA_PATH)

print("Dataset loaded successfully")
print("Shape:", df.shape)

# --------------------------------------------------
# 2. Basic inspection
# --------------------------------------------------

print("\nColumns:")
print(df.columns.tolist())

print("\nTarget distribution:")
print(df[TARGET].value_counts())

print("\nMissing target values:")
print(df[TARGET].isna().sum())

# Remove rows where target is missing
df = df.dropna(subset=[TARGET])

# --------------------------------------------------
# 3. Separate X and y
# --------------------------------------------------

X = df.drop(columns=[TARGET])
y = df[TARGET]

# Remove identifier/index columns
columns_to_remove = []

for col in ["Unnamed: 0", "id"]:
    if col in X.columns:
        columns_to_remove.append(col)

X = X.drop(columns=columns_to_remove)

print("\nFeatures used:")
print(X.columns.tolist())

# --------------------------------------------------
# 4. Identify categorical and numerical columns
# --------------------------------------------------

categorical_features = X.select_dtypes(
    include=["object", "category"]
).columns.tolist()

numerical_features = X.select_dtypes(
    exclude=["object", "category"]
).columns.tolist()

print("\nCategorical features:")
print(categorical_features)

print("\nNumerical features:")
print(numerical_features)

# --------------------------------------------------
# 5. Preprocessing
# --------------------------------------------------

preprocessor = ColumnTransformer(
    transformers=[
        (
            "categorical",
            OneHotEncoder(handle_unknown="ignore"),
            categorical_features
        ),
        (
            "numerical",
            "passthrough",
            numerical_features
        ),
    ]
)

# --------------------------------------------------
# 6. Model
# --------------------------------------------------

model = RandomForestClassifier(
    n_estimators=200,
    random_state=42,
    n_jobs=-1
)

pipeline = Pipeline(
    steps=[
        ("preprocessing", preprocessor),
        ("model", model)
    ]
)

# --------------------------------------------------
# 7. Train/test split
# --------------------------------------------------

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

print("\nTraining samples:", len(X_train))
print("Test samples:", len(X_test))

# --------------------------------------------------
# 8. Train
# --------------------------------------------------

print("\nTraining multiclass model...")

pipeline.fit(X_train, y_train)

# --------------------------------------------------
# 9. Predict
# --------------------------------------------------

y_pred = pipeline.predict(X_test)

# --------------------------------------------------
# 10. Metrics
# --------------------------------------------------

print("\n==============================")
print("MULTICLASS RESULTS")
print("==============================")

print("\nAccuracy:")
print(accuracy_score(y_test, y_pred))

print("\nBalanced Accuracy:")
print(balanced_accuracy_score(y_test, y_pred))

print("\nMacro F1:")
print(f1_score(y_test, y_pred, average="macro"))

print("\nWeighted F1:")
print(f1_score(y_test, y_pred, average="weighted"))

print("\nClassification Report:")
print(classification_report(y_test, y_pred))

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, y_pred))