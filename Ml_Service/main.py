import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score

from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestRegressor

from sklearn.ensemble import RandomForestClassifier


from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)
df = pd.read_csv("sleep15000(morning).csv")

df.head()
df.info()
df.describe()
df.drop("user_id", axis=1, inplace=True)
le_gender = LabelEncoder()
df['gender'] = le_gender.fit_transform(df['gender'])

le_occ = LabelEncoder()
df['occupation'] = le_occ.fit_transform(df['occupation'])
X = df[
    [
        'age',
        'gender',
        'occupation',
        'daily_screen_time_hours',
        'phone_usage_before_sleep_minutes',
        'sleep_duration_hours',
        'caffeine_intake_cups',
        'physical_activity_minutes',
        'notifications_received_per_day'
    ]
]

y = df['mental_fatigue_score']
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)
model = RandomForestRegressor(
    n_estimators=100,
    random_state=42
)

model.fit(X_train, y_train)

# Predict
preds = model.predict(X_test)


mae = mean_absolute_error(y_test, preds)

mse = mean_squared_error(y_test, preds)
rmse = np.sqrt(mse)

r2 = r2_score(y_test, preds)

print("MAE:", mae)
print("RMSE:", rmse)
print("R2:", r2)
importance = pd.DataFrame({
    'Feature': X.columns,
    'Importance': model.feature_importances_
})

importance = importance.sort_values(
    by='Importance',
    ascending=False
)

print(importance)
def fatigue_category(score):
    if score <= 3:
        return "Low"
    elif score <= 6:
        return "Moderate"
    else:
        return "High"

df['fatigue_category'] = df[
    'mental_fatigue_score'
].apply(fatigue_category)



print(df['fatigue_category'].value_counts())
df['fatigue_category'] = (
    df['fatigue_category']
    .astype(str)
    .str.strip()
)

print(df['fatigue_category'].unique())

print(df['fatigue_category'].value_counts(dropna=False))
y = df['fatigue_category']
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

clf = RandomForestClassifier(
    n_estimators=100,
    random_state=42,
    class_weight='balanced'
)

clf.fit(X_train, y_train)

#prediction
preds = clf.predict(X_test)
# Evaluation
from sklearn.metrics import classification_report

print(classification_report(y_test, preds))