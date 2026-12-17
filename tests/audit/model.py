"""One fresh, greedy field-selection turn per task and arm. Only public fixtures."""
import json, sys, os
from pathlib import Path

import torch
import transformers
from transformers import AutoModelForCausalLM, AutoTokenizer

model_id = "Qwen/Qwen2.5-1.5B-Instruct"
rev = "989aa7980e4cf806f80c7fef2b1adb7bc71aa306"
if os.environ.get('AUDIT_MODEL') == '3B':
    from huggingface_hub import model_info
    model_id = "Qwen/Qwen2.5-3B-Instruct"
    rev = model_info(model_id).sha
print("MODEL", model_id, rev, torch.__version__, transformers.__version__, flush=True)
torch.set_num_threads(4)
torch.set_num_interop_threads(1)
tokenizer = AutoTokenizer.from_pretrained(model_id, revision=rev, trust_remote_code=False)
model = AutoModelForCausalLM.from_pretrained(
    model_id, revision=rev, trust_remote_code=False, use_safetensors=True,
    torch_dtype=torch.float32,
).eval()
entries = json.loads(Path(__file__).with_name('entries.json').read_text())
tokenizer.padding_side = 'left'
