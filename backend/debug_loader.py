import sys
import os
# Add current directory to path
sys.path.append(os.getcwd())
from app.data_loader import movie_loader
print(f"Columns: {movie_loader.df.columns.tolist()}")
title_to_find = "Oscar et la dame rose"
match = movie_loader.get_movie_by_title(title_to_find)
print(f"Match for '{title_to_find}': {match is not None}")
