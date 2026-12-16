import os
import sys
import json
import base64
import time
import urllib.request
import urllib.error
from PIL import Image, ImageDraw, ImageFont

project_root = r"C:\Users\lucia\OneDrive\Área de Trabalho\TODAS AS PASTAS\PLATAFORMA TOON TALES KIS AUDIO BIBLICO"
env_path = os.path.join(project_root, ".env")

fal_key = None
if os.path.exists(env_path):
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            if line.strip().startswith("FAL_KEY="):
                fal_key = line.strip().split("=", 1)[1].strip().strip('"').strip("'")

if not fal_key:
    fal_key = os.environ.get("FAL_KEY")

print(f"[AUTH] Usando FAL_KEY: {fal_key[:8] if fal_key else 'NONE'}...{fal_key[-6:] if fal_key else 'NONE'}")

def file_to_data_uri(path):
    with open(path, "rb") as f:
        data = f.read()
    b64 = base64.b64encode(data).decode("utf-8")
    ext = os.path.splitext(path)[1].lower().replace(".", "")
    if ext == "jpg":
        ext = "jpeg"
    return f"data:image/{ext};base64,{b64}"

def submit_and_wait(endpoint, payload):
    url = f"https://queue.fal.run/{endpoint}"
    headers = {
        "Authorization": f"Key {fal_key}",
        "Content-Type": "application/json",
        "User-Agent": "ToonTalesKids/1.0"
    }
    
    print(f"\n[SUBMIT] Enviando payload para {url}...")
    req_data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=req_data, headers=headers, method="POST")
    
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        err_msg = e.read().decode("utf-8")
        print(f"[ERROR] Falha no submit HTTP {e.code}: {err_msg}")
        raise RuntimeError(f"HTTP {e.code}: {err_msg}")
        
    status_url = data.get("status_url")
    response_url = data.get("response_url")
    request_id = data.get("request_id")
    print(f"[QUEUED] Request ID: {request_id}")
    print(f"[STATUS URL] {status_url}")
    
    start_time = time.time()
    while True:
        elapsed = int(time.time() - start_time)
        status_req = urllib.request.Request(status_url, headers=headers, method="GET")
        try:
            with urllib.request.urlopen(status_req) as resp:
                status_data = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            print(f"[WARN] Erro status ({e.code}). Tentando novamente...")
            time.sleep(2)
            continue
            
        status = status_data.get("status")
        print(f"[{elapsed}s] Status: {status}")
        
        if status == "COMPLETED":
            result_req = urllib.request.Request(response_url, headers=headers, method="GET")
            with urllib.request.urlopen(result_req) as resp:
                result_data = json.loads(resp.read().decode("utf-8"))
            return result_data
        elif status in ["FAILED", "ERROR"]:
            raise RuntimeError(f"Geração falhou: {status_data}")
            
        time.sleep(3)

def download_image(img_url, dest_path):
    print(f"[DOWNLOAD] Baixando imagem para {dest_path}...")
    req = urllib.request.Request(img_url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req) as resp:
        data = resp.read()
    with open(dest_path, "wb") as f:
        f.write(data)
    print(f"[SUCCESS] Imagem salva: {dest_path} ({len(data)} bytes)")

def run():
    char_dir = os.path.join(project_root, "EDITORIAL_LIBRARY", "CHARACTERS")
    adao_canonical = os.path.join(char_dir, "ADAO_CANONICAL_FACE_V1.png")
    adam_gold = os.path.join(char_dir, "ADAM_MASTER_OFFICIAL_GOLD_V1.png")
    adao_two_shot = os.path.join(char_dir, "ADAO_TWO_SHOT_FACE_CROP_V1.png")
    
    prompt = (
        "A cinematic medium shot of Adam in the Garden of Eden, 3/4 body angle, "
        "head gently turned looking sideways, Premium Biblical 3D Family Cinematic Animation, "
        "sophisticated stylized realism, warm natural golden sunlight, lush living Eden vegetation, "
        "atmospheric depth, volumetric light rays, friendly serene masculine expression, "
        "green leaf tunic, pristine animation feature-film quality, consistent character model."
    )
    
    negative_prompt = (
        "photorealistic human, live action, photograph, real human pores, hyperrealistic adult, "
        "different person, different face, different hairstyle, different beard, elderly, child, "
        "facial identity drift, low quality, deformed, watermark, text, signature."
    )
    
    seed = 42109
    
    print("\n" + "="*60)
    print("EXECUTANDO TESTE A: fal-ai/flux-pulid (Single-Ref)")
    print("="*60)
    payload_a = {
        "prompt": prompt,
        "reference_image_url": file_to_data_uri(adao_canonical),
        "id_weight": 1.0,
        "seed": seed,
        "image_size": "landscape_16_9",
        "num_images": 1
    }
    res_a = submit_and_wait("fal-ai/flux-pulid", payload_a)
    images_a = res_a.get("images", [])
    if not images_a:
        raise RuntimeError(f"Sem imagem no Teste A: {res_a}")
    out_a = os.path.join(char_dir, "TEST_A_ADAO_FLUX_PULID.png")
    download_image(images_a[0]["url"], out_a)
    
    print("\n" + "="*60)
    print("EXECUTANDO TESTE B: fal-ai/pulid (Multi-Ref, Fidelity)")
    print("="*60)
    payload_b = {
        "prompt": prompt,
        "negative_prompt": negative_prompt,
        "reference_images": [
            {"image_url": file_to_data_uri(adao_canonical)},
            {"image_url": file_to_data_uri(adam_gold)},
            {"image_url": file_to_data_uri(adao_two_shot)}
        ],
        "mode": "fidelity",
        "id_scale": 1.0,
        "seed": seed,
        "image_size": "landscape_16_9",
        "num_images": 1
    }
    res_b = submit_and_wait("fal-ai/pulid", payload_b)
    images_b = res_b.get("images", [])
    if not images_b:
        raise RuntimeError(f"Sem imagem no Teste B: {res_b}")
    out_b = os.path.join(char_dir, "TEST_B_ADAO_PULID_MULTIREF.png")
    download_image(images_b[0]["url"], out_b)
    
    print("\n[TODOS OS TESTES CONCLUÍDOS COM SUCESSO]")

if __name__ == "__main__":
    run()
