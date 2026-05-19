import fitz
import os
import json

pdf_dir = r'd:\A web de examen para tpo'
files = [f for f in os.listdir(pdf_dir) if f.endswith('.pdf')]

all_content = {}
for fname in files:
    path = os.path.join(pdf_dir, fname)
    doc = fitz.open(path)
    pages = []
    for i, page in enumerate(doc):
        text = page.get_text()
        pages.append({'page': i+1, 'text': text.strip()})
    all_content[fname] = pages
    doc.close()

# Save to JSON
with open(r'd:\A web de examen para tpo\pdf_content.json', 'w', encoding='utf-8') as f:
    json.dump(all_content, f, ensure_ascii=False, indent=2)

print('Content saved successfully')
print(f'Total PDFs: {len(all_content)}')
for fname, pages in all_content.items():
    total_chars = sum(len(p['text']) for p in pages)
    print(f'  {fname}: {len(pages)} pages, {total_chars} chars')
