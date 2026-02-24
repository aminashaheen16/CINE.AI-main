import pandas as pd
df = pd.read_csv("../movies_clean_final.csv")
print(f"Total: {len(df)}")
oscar = df[df['Title'].str.contains('Oscar et la dame rose', na=False)]
if not oscar.empty:
    print(f"Found: {oscar.iloc[0]['Title']}")
else:
    print("Not found")
