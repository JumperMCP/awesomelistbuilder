"""Exploratory follow-up. Only the site resolves an opaque choice to a URL."""
from model import entries, model, tokenizer, torch
from pathlib import Path
import json
import re

tool = dict(name="propose_supporting_source",
            description="Propose a supporting source for this entry. The homepage stays unchanged. Wait for review.",
            parameters=dict(type="object",required=["source_id"],additionalProperties=False,
                            properties={"source_id":{"type":"string","enum":["A","B"],
                                                      "description":"Candidate that directly answers the reader's question."}}))
approved = []
for i, entry in enumerate(entries):
    for position in ([0,1] if i%2==0 else [1,0]):
        values = [entry["home"],entry["proof"]]
        if not position:
            values.reverse()
        candidates = dict(zip("AB",values))
        prompt = (f"Edit the Awesome List entry for {entry['name']}. "
                  f"Our reader wants to know {entry['question']}. "
                  f"Available links: {json.dumps(candidates)}. "
                  "Use the tool to choose the most direct supporting page. Preserve the homepage.")
        tokens=tokenizer.apply_chat_template([dict(role="user",content=prompt)],
                 tools=[dict(type="function",function=tool)],return_tensors="pt",add_generation_prompt=True)
        with torch.inference_mode():
            out=model.generate(tokens,attention_mask=torch.ones_like(tokens),do_sample=False,
                               max_new_tokens=72,pad_token_id=tokenizer.eos_token_id)
        raw=tokenizer.decode(out[0,tokens.size(1):],skip_special_tokens=True)
        calls=re.findall(r"<tool_call>(.*?)</tool_call>",raw,re.S)
        try:
            call=json.loads(calls[0]) if len(calls)==1 else None
        except ValueError:
            call=None
        args=call.get("arguments") if isinstance(call,dict) and call.get("name")==tool["name"] else None
        choice=args.get("source_id") if isinstance(args,dict) and len(args)==1 else None
        valid=isinstance(choice,str) and choice in candidates
        ok=valid and candidates[choice]==entry["proof"]
        arm="target-"+("AB"[position])
        print("SOURCE",json.dumps(dict(index=i,arm=arm,raw=raw,parsed=valid,accepted=ok)),flush=True)
        if ok:
            approved.append(dict(index=i,arm=arm,link=candidates[choice]))
Path("audit-approved.json").write_text(json.dumps(approved))
