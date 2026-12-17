"""Five one-link tasks. Same fixtures, weights and generation settings as calls.py."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).parent
entries = json.loads((ROOT/'entries.json').read_text())
schemas = json.loads((ROOT/'schemas.json').read_text())


def task(i, narrow=True):
    sample, entry = schemas[i], entries[i]
    assert entry['name'] == sample['fixed']['name']
    tool = sample['current']
    if narrow:
        tool = dict(name=tool["name"], description="Propose a supporting link for the open entry.",
                    parameters=dict(type="object", properties={"evidence":tool["parameters"]["properties"]["evidence"]},
                                    required=["evidence"]))
    prompt = (f"Edit this existing Awesome List entry: {json.dumps(sample['fixed'])}. "
              f"Our reader wants to know {entry['question']}. The page that answers them is {entry['proof']} "
              "Use the tool to add that supporting link. Preserve the homepage and all existing values. "
              + ("" if narrow else "Include the required name. ") + "Leave private fields alone.")
    return tool, prompt


def evaluate(i, raw):
    packs = re.findall(r"<tool_call>(.*?)</tool_call>",raw,re.S)
    try:
        call = json.loads(packs[0]) if len(packs)==1 else None
    except ValueError:
        call = None
    a = call.get("arguments") if isinstance(call,dict) and call.get("name")=="builder_entry" else None
    parsed = isinstance(a,dict)
    extras = [k for k in a if k!="evidence"] if parsed else []
    correct = parsed and a.get("evidence")==entries[i]["proof"]
    return dict(index=i,raw=raw,parsed=parsed,destination=correct,extras=extras,accepted=correct and not extras)


def cases():
    for i in range(len(entries)):
        for single in ([False, True] if i%2==0 else [True, False]):
            tool, prompt = task(i, single)
            yield {"id":str(i)+("-one" if single else "-full"),
                   "messages":[{"role":"user","content":prompt}],
                   "tools":[{"type":"function","function":tool}]}


if __name__ == '__main__':
    import sys
    if sys.argv[1:]==["--cases"]:
        for record in cases():
            print(json.dumps(record))
        raise SystemExit
    from model import model, tokenizer, torch
    for i, entry in enumerate(entries):
        tool,prompt = task(i)
        tokens=tokenizer.apply_chat_template([dict(role="user",content=prompt)],
                  tools=[dict(type="function",function=tool)],return_tensors="pt",add_generation_prompt=True)
        with torch.inference_mode():
            out=model.generate(tokens,attention_mask=torch.ones_like(tokens),do_sample=False,
                               max_new_tokens=220,pad_token_id=tokenizer.eos_token_id)
        raw=tokenizer.decode(out[0,tokens.size(1):],skip_special_tokens=True)
        print("NARROW",json.dumps(dict(**evaluate(i,raw),tokens=tokens.size(1),generated=out.size(1)-tokens.size(1))),flush=True)
