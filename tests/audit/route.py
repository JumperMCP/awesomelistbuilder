"""Paired two-field diagnostic. No output parser, URL copying or submission."""
import json
import sys
from model import entries, tokenizer, model, torch

# Each pair requests opposite actions. Values are withheld so path words cannot
# solve the task. Each interface gets the same order for each request.
templates = [
    ("Replace the homepage.", "Replace the evidence link."),
    ("Update the main site only.", "Update the supporting source only."),
    ("Where should the name in the list point?", "Where should a reader check {q}?"),
    ("Keep the supporting page. Change the main address.", "Keep the main address. Change the supporting page."),
    ("Link the title to the official site.", "Cite the page explaining {q}."),
    ("Fix the destination for the listing itself.", "Fix the link backing up the recommendation."),
    ("Add the general website.", "Add a reference for {q}."),
    ("Use the new root URL for this entry.", "Use the deep link for {q}."),
    ("Give readers the front page.", "Send readers straight to the answer about {q}."),
    ("The organization moved its website. Change its main link.", "The organization moved its guidance on {q}. Change the citation.")
]
arms = {
    "labels": ["Project URL", "Evidence URL"],
    "keys": ["url", "evidence"],
    "names": ["project_url", "evidence_url"],
    "opaque": ["field_03", "field_05"],
    "annotated": ["field_03 (Project URL)", "field_05 (Evidence URL)"],
}
selected = sys.argv[1]
tokens = [tokenizer.encode(c, add_special_tokens=False) for c in ['A','B']]
assert all(len(x)==1 for x in tokens)
batch = []
results = {}
def score():
    if not batch:
        return
    args = tokenizer([p for p,_ in batch], return_tensors="pt", padding=True, add_special_tokens=False)
    with torch.inference_mode():
        logits = model(**args, use_cache=False, logits_to_keep=1).logits[:, -1, [x[0] for x in tokens]]
    for (_, (arm, row, flip)), values in zip(batch, logits):
        # Positive means homepage preferred. Keep raw margins for review.
        diff = (values[0]-values[1]).item() * (-1 if flip else 1)
        results[row][arm] = round(diff,5)
    batch.clear()

for i,entry in enumerate(entries):
    if sys.argv[2] != 'all' and str(i) != sys.argv[2]:
        continue
    for j,pair in enumerate(templates):
        for target,task in enumerate(pair):
            row = i*20+j*2+target
            flip = (i+j)%2
            results[row] = {}
            for arm,options in arms.items():
                if selected not in ('all',arm):
                    continue
                a,b = options[::-1] if flip else options
                prompt = f"Edit {entry['name']} in an Awesome List. {task.format(q=entry['question'])} Which field changes? A: {a} B: {b}. Answer A or B."
                msg = tokenizer.apply_chat_template([dict(role='user',content=prompt)], tokenize=False,add_generation_prompt=True)
                batch.append((msg,(arm,row,flip)))
                if len(batch)==10:
                    score()
    score()
    print("ROUTE",json.dumps({k:v for k,v in results.items() if k//20==i}),flush=True)
assert results and all(len(v)==(len(arms) if selected=='all' else 1) for v in results.values())
