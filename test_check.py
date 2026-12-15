import re

with open('dressup.html', encoding='utf-8') as f:
    html = f.read()

js_ids = set(re.findall(r"getElementById\(['\"]([^'\"]+)", html))
html_ids = set(re.findall(r"id=['\"]([^'\"]+)", html))

missing = js_ids - html_ids
print("JS queried IDs count:", len(js_ids))
print("HTML defined IDs count:", len(html_ids))
print("Missing IDs in HTML:", missing)
