"""Ajuste fino con LoRA de un modelo abierto pequeño (ejecútalo en Colab con GPU).

    pip install -r requirements-lora.txt
    python scripts/entrenar_lora.py --modelo Qwen/Qwen3-0.6B --datos datos/entreno.jsonl --salida salidas/lora

Es un punto de partida: ajusta la instrucción, los hiperparámetros y el formato de la respuesta a tu tarea.
"""
import argparse
import sys

sys.path.insert(0, "src")
from proyecto.datos import cargar_jsonl          # noqa: E402
from proyecto.sft import construir_ejemplo       # noqa: E402

INSTRUCCION = "Clasifica la reseña como positiva, negativa o neutra. Responde solo con la etiqueta.\n\nReseña: {texto}"


def main():
    import torch
    from peft import LoraConfig, get_peft_model
    from transformers import AutoModelForCausalLM, AutoTokenizer

    ap = argparse.ArgumentParser()
    ap.add_argument("--modelo", default="Qwen/Qwen3-0.6B")
    ap.add_argument("--datos", required=True)
    ap.add_argument("--salida", default="salidas/lora")
    ap.add_argument("--epocas", type=int, default=2)
    ap.add_argument("--lr", type=float, default=2e-4)
    ap.add_argument("--r", type=int, default=8)
    a = ap.parse_args()

    torch.manual_seed(0)
    tok = AutoTokenizer.from_pretrained(a.modelo)
    modelo = AutoModelForCausalLM.from_pretrained(a.modelo, dtype=torch.bfloat16, device_map="auto")
    modelo = get_peft_model(modelo, LoraConfig(r=a.r, lora_alpha=2 * a.r, lora_dropout=0.05,
                                               target_modules=["q_proj", "v_proj"], task_type="CAUSAL_LM"))
    modelo.print_trainable_parameters()

    ejemplos = []
    for ej in cargar_jsonl(a.datos):
        prompt = tok.apply_chat_template([{"role": "user", "content": INSTRUCCION.format(texto=ej["texto"])}],
                                         tokenize=False, add_generation_prompt=True, enable_thinking=False)
        ids_p = tok(prompt, add_special_tokens=False)["input_ids"]
        ids_r = tok(ej["etiqueta"] + tok.eos_token, add_special_tokens=False)["input_ids"]
        ejemplos.append(construir_ejemplo(ids_p, ids_r, max_len=512))

    opt = torch.optim.AdamW([p for p in modelo.parameters() if p.requires_grad], lr=a.lr)
    modelo.train()
    for epoca in range(a.epocas):
        for i, ej in enumerate(ejemplos):            # lotes de 1 para que el ejemplo sea corto; usa un collator para más
            lote = {k: torch.tensor([v], device=modelo.device) for k, v in ej.items()}
            perdida = modelo(**lote).loss
            perdida.backward(); opt.step(); opt.zero_grad()
            if i % 50 == 0:
                print(f"época {epoca} · ejemplo {i} · pérdida {perdida.item():.3f}")
    modelo.save_pretrained(a.salida)                 # guarda solo los adaptadores, en safetensors
    print("Adaptadores guardados en", a.salida)


if __name__ == "__main__":
    main()
