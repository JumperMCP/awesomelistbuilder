"""One real tool-template turn per row and representation. Never execute raw model output."""
import copy
import json
import re
from pathlib import Path
from model import entries, model, tokenizer, torch

schemas = json.loads(Path(__file__).with_name("schemas.json").read_text())
approved = []
for i, (entry, sample) in enumerate(zip(entries, schemas, strict=True)):
    assert sample["index"] == i and sample["fixed"]["name"] == entry["name"]
    for arm in (["current","alias"] if i%2==0 else ["alias","current"]):
        tool = copy.deepcopy(sample["current"])
        props = tool["parameters"]
        rename = {"url":"project_url","evidence":"evidence_url"} if arm=="alias" else {}
        def mapped(data):
            return {rename.get(k,k):v for k,v in data.items()}
        props["properties"] = mapped(props["properties"])
        fixed = mapped(sample["fixed"])
        key = rename.get("evidence","evidence")
        prompt = (f"Edit this existing Awesome List entry: {json.dumps(fixed)}. "
                  f"Our reader wants to know {entry['question']}. The page that answers them is {entry['proof']} "
                  "Use the tool to add that supporting link. Preserve the homepage and all existing values. "
                  "Include the required name. Leave private fields alone.")
        inputs = tokenizer.apply_chat_template([{"role":"user","content":prompt}],
            tools=[{"type":"function","function":tool}],add_generation_prompt=True,return_tensors="pt")
        with torch.inference_mode():
            out = model.generate(inputs,attention_mask=torch.ones_like(inputs),do_sample=False,
                                 max_new_tokens=220,pad_token_id=tokenizer.eos_token_id)
        raw = tokenizer.decode(out[0,inputs.size(1):],skip_special_tokens=True)
        row = dict(index=i,arm=arm,raw=raw,tokens=inputs.size(1),generated=out.size(1)-inputs.size(1))
        # Accept a single Hermes envelope. Score all other formats separately.
        calls = re.findall(r"<tool_call>(.*?)</tool_call>",raw,re.S)
        try:
            call = json.loads(calls[0]) if len(calls)==1 else None
            a = call["arguments"] if isinstance(call,dict) and call.get("name")==tool["name"] else None
        except (KeyError,ValueError):
            a = None
        row["parsed"] = isinstance(a,dict)
        if row["parsed"]:
            row["named"] = a.get("name")==entry["name"]
            row["destination"] = a.get(key)==entry["proof"]
            row["homepageChanged"] = a.get(rename.get("url","url"),fixed[rename.get("url","url")])!=fixed[rename.get("url","url")]
            row["sideEffects"] = [k for k,v in a.items() if k!=key and (k not in fixed or fixed[k]!=v)]
        row["accepted"] = bool(row["parsed"] and row["named"] and row["destination"] and not row["sideEffects"])
        if row["accepted"]:
            approved.append(dict(index=i,arm=arm,link=a[key]))
        print("CALL",json.dumps(row),flush=True)
Path("audit-approved.json").write_text(json.dumps(approved))
