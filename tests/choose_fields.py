"""One fresh, greedy field-selection turn per task and arm. Only public fixtures."""
import json
from pathlib import Path

import torch
import transformers
from transformers import AutoModelForCausalLM, AutoTokenizer

model_id = "Qwen/Qwen2.5-1.5B-Instruct"
rev = "989aa7980e4cf806f80c7fef2b1adb7bc71aa306"
print("MODEL", model_id, rev, torch.__version__, transformers.__version__, flush=True)
torch.set_num_threads(4)
tokenizer = AutoTokenizer.from_pretrained(model_id, revision=rev, trust_remote_code=False)
model = AutoModelForCausalLM.from_pretrained(
    model_id, revision=rev, trust_remote_code=False, use_safetensors=True,
    torch_dtype=torch.float32,
).eval()
data = json.loads(Path("inputs.json").read_text())
plans = {"menus": data["menus"], "help": data["help"]}
for index, task in enumerate(data["tasks"]):
    project = task["name"]
    plans[project] = {}
    modes = ["ordinary", "declarative"]
    for mode in (modes if index == 0 else modes[::-1]):
        help_text = f"Field help: {json.dumps(data['help'][mode])}. " if data["help"] else ""
        prompt = (
            f"Edit the existing entry for {project}. Choose two field names from "
            f"{json.dumps(data['menus'][mode])}. "
            f"{help_text}"
            f"First choose the field for this short description recommending the project: {task['text']} "
            "Second choose the field for a link supporting that recommendation. "
            "Preserve the project homepage and the expert's personal advice. "
            "Return only a JSON array of two exact field names in order."
        )
        ids = tokenizer.apply_chat_template(
            [{"role": "user", "content": prompt}], add_generation_prompt=True,
            return_tensors="pt",
        )
        with torch.inference_mode():
            out = model.generate(ids, attention_mask=torch.ones_like(ids), do_sample=False,
                                 max_new_tokens=32, pad_token_id=tokenizer.eos_token_id)
        raw = tokenizer.decode(out[0, ids.shape[1]:], skip_special_tokens=True)
        print("CHOICE", json.dumps(dict(project=project, mode=mode, raw=raw,
                                       tokens=ids.shape[1], generated=out.shape[1]-ids.shape[1])))
        try:
            fields = json.loads(raw)
        except ValueError:
            fields = None
        plans[project][mode] = fields
Path("plans.json").write_text(json.dumps(plans))
