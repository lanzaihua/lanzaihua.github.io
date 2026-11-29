import json
import re
import sys

import pymupdf

path = sys.argv[1]
doc = pymupdf.open(path)
text = "\n".join(page.get_text() for page in doc)
metrics = {
    "pages": doc.page_count,
    "chars": len(text),
    "backslash": text.count("\\"),
    "dollar": text.count("$"),
    "replacement": text.count("\ufffd"),
    "begin": text.count("\\begin{"),
    "frac": text.count("\\frac"),
    "text": text,
}
print(json.dumps(metrics, ensure_ascii=False))
