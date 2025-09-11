import sys, os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

import asyncio
import json
import statistics
import time
from datetime import datetime
from pathlib import Path
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

# ---------------- 30 TEST CASES -----------------
def get_test_cases():
    return [
        # ---- Documentation ----
        {"name": "calculate_area", "type": "documentation", "code": "def calculate_area(width, height):\n    return width * height"},
        {"name": "factorial_function", "type": "documentation", "code": "def factorial(n):\n    if n == 0:\n        return 1\n    return n * factorial(n-1)"},
        {"name": "string_utils", "type": "documentation", "code": "def reverse_string(s):\n    return s[::-1]"},
        {"name": "fibonacci", "type": "documentation", "code": "def fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)"},
        {"name": "prime_check", "type": "documentation", "code": "def is_prime(n):\n    if n <= 1:\n        return False\n    for i in range(2, int(n**0.5)+1):\n        if n % i == 0:\n            return False\n    return True"},
        {"name": "palindrome", "type": "documentation", "code": "def is_palindrome(s):\n    return s == s[::-1]"},
        {"name": "average", "type": "documentation", "code": "def average(lst):\n    return sum(lst) / len(lst) if lst else 0"},
        {"name": "sort_numbers", "type": "documentation", "code": "def sort_numbers(lst):\n    return sorted(lst)"},
        {"name": "gcd", "type": "documentation", "code": "def gcd(a,b):\n    while b:\n        a,b = b, a%b\n    return a"},
        {"name": "lcm", "type": "documentation", "code": "def lcm(a,b):\n    from math import gcd\n    return a*b//gcd(a,b)"},
        {"name": "capitalize_words", "type": "documentation", "code": "def capitalize_words(s):\n    return ' '.join(word.capitalize() for word in s.split())"},
        {"name": "factorial_iter", "type": "documentation", "code": "def factorial_iter(n):\n    res=1\n    for i in range(1,n+1):\n        res*=i\n    return res"},
        {"name": "count_vowels", "type": "documentation", "code": "def count_vowels(s):\n    return sum(1 for c in s.lower() if c in 'aeiou')"},
        {"name": "merge_dicts", "type": "documentation", "code": "def merge_dicts(d1,d2):\n    return {**d1, **d2}"},
        {"name": "flatten_list", "type": "documentation", "code": "def flatten_list(lst):\n    return [item for sublist in lst for item in sublist]"},

        # ---- Tests ----
        {"name": "calculate_area_test", "type": "test", "code": "def calculate_area(width, height):\n    return width * height"},
        {"name": "factorial_test", "type": "test", "code": "def factorial(n):\n    if n == 0:\n        return 1\n    return n * factorial(n-1)"},
        {"name": "reverse_test", "type": "test", "code": "def reverse_string(s):\n    return s[::-1]"},
        {"name": "fibonacci_test", "type": "test", "code": "def fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)"},
        {"name": "prime_test", "type": "test", "code": "def is_prime(n):\n    if n <= 1:\n        return False\n    for i in range(2, int(n**0.5)+1):\n        if n % i == 0:\n            return False\n    return True"},
        {"name": "palindrome_test", "type": "test", "code": "def is_palindrome(s):\n    return s == s[::-1]"},
        {"name": "average_test", "type": "test", "code": "def average(lst):\n    return sum(lst) / len(lst) if lst else 0"},
        {"name": "sort_numbers_test", "type": "test", "code": "def sort_numbers(lst):\n    return sorted(lst)"},
        {"name": "gcd_test", "type": "test", "code": "def gcd(a,b):\n    while b:\n        a,b = b, a%b\n    return a"},
        {"name": "lcm_test", "type": "test", "code": "def lcm(a,b):\n    from math import gcd\n    return a*b//gcd(a,b)"},
        {"name": "capitalize_words_test", "type": "test", "code": "def capitalize_words(s):\n    return ' '.join(word.capitalize() for word in s.split())"},
        {"name": "factorial_iter_test", "type": "test", "code": "def factorial_iter(n):\n    res=1\n    for i in range(1,n+1):\n        res*=i\n    return res"},
        {"name": "count_vowels_test", "type": "test", "code": "def count_vowels(s):\n    return sum(1 for c in s.lower() if c in 'aeiou')"},
        {"name": "merge_dicts_test", "type": "test", "code": "def merge_dicts(d1,d2):\n    return {**d1, **d2}"},
        {"name": "flatten_list_test", "type": "test", "code": "def flatten_list(lst):\n    return [item for sublist in lst for item in sublist]"},
    ]

# ---------------- AI SERVICE -----------------
class AIService:
    def __init__(self):
        self.models = {
            "starcoder2": {"model": None, "tokenizer": None, "loaded": False},
            "codebert": {"model": None, "tokenizer": None, "loaded": False}
        }

    def load_model(self, model_name: str):
        try:
            if model_name == "starcoder2" and not self.models["starcoder2"]["loaded"]:
                tok = AutoTokenizer.from_pretrained("bigcode/starcoder2-7b")
                model = AutoModelForCausalLM.from_pretrained("bigcode/starcoder2-7b")
                self.models["starcoder2"].update({"tokenizer": tok, "model": model, "loaded": True})

            elif model_name == "codebert" and not self.models["codebert"]["loaded"]:
                tok = AutoTokenizer.from_pretrained("microsoft/codebert-base")
                model = AutoModelForCausalLM.from_pretrained("microsoft/codebert-base", is_decoder=True)
                self.models["codebert"].update({"tokenizer": tok, "model": model, "loaded": True})

        except Exception as e:
            print(f"❌ Failed to load {model_name}: {e}")
            return False
        return True

    def generate_with_model(self, prompt: str, model_name: str, max_length: int = 200):
        start = time.time()
        tok = self.models[model_name]["tokenizer"]
        model = self.models[model_name]["model"]
        inputs = tok.encode(prompt, return_tensors="pt", truncation=True, max_length=512)
        with torch.no_grad():
            outputs = model.generate(inputs, max_length=len(inputs[0])+max_length, num_return_sequences=1,
                                     temperature=0.7, do_sample=True, pad_token_id=tok.eos_token_id, top_p=0.9)
        text = tok.decode(outputs[0], skip_special_tokens=True)
        response = text[len(prompt):].strip()
        gen_time = time.time() - start

        is_valid = any(k in response.lower() for k in ['def ', 'class ', 'import ', '"""', "'''"]) if "docstring" in prompt.lower() else any(k in response.lower() for k in ['def test', 'assert', 'import pytest', 'import unittest'])
        quality = min(100, 20*(len(response)//25) + 20*( '"""' in response or "'''" in response) + 20*( 'assert' in response or 'import pytest' in response))

        return {"success": True, "response": response, "generation_time": gen_time, "is_valid": is_valid, "quality_score": quality}

    def run_model_benchmark(self, test_cases, model_name):
        results=[]
        total_time=0
        success_count=0
        for i, case in enumerate(test_cases):
            print(f"🧪 Testing {model_name} case {i+1}/{len(test_cases)}")
            prompt = f"Write a Python docstring for this function:\n\n{case['code']}\n\nDocstring:" if case['type']=='documentation' else f"Write a pytest test for this function:\n\n{case['code']}\n\nTest code:"
            res=self.generate_with_model(prompt, model_name)
            results.append({"test_case": case["name"], "result": res, "expected_type": case["type"]})
            if res["success"] and res["is_valid"]:
                success_count+=1
                total_time+=res["generation_time"]
            time.sleep(0.5)
        return {"model": model_name, "success_rate": (success_count/len(test_cases))*100,
                "avg_generation_time": total_time/success_count if success_count else 0,
                "total_test_cases": len(test_cases),
                "successful_cases": success_count,
                "detailed_results": results}

# ---------------- BENCHMARK -----------------
async def comprehensive_model_benchmark():
    test_cases = get_test_cases()
    models_to_test = ["starcoder2", "codebert"]
    results = {}
    ai_service = AIService()
    for model_name in models_to_test:
        print(f"\n🚀 Starting benchmark for {model_name}...")
        if not ai_service.load_model(model_name):
            print(f"❌ Failed to load {model_name}")
            continue
        model_results = ai_service.run_model_benchmark(test_cases, model_name)
        results[model_name] = model_results
        print(f"✅ {model_name} benchmark completed: {model_results['success_rate']:.1f}% success")
    return results

async def main():
    print("🤖 Running StarCoder2 & CodeBERT Benchmark")
    results = await comprehensive_model_benchmark()
    Path("benchmarks").mkdir(exist_ok=True)
    timestamp=datetime.now().strftime("%Y%m%d_%H%M%S")
    out_file=f"benchmarks/code_models_benchmark_{timestamp}.json"
    with open(out_file,'w') as f:
        json.dump(results,f,indent=2)
    print(f"\n🎉 Benchmark completed! Results saved to {out_file}\n")

if __name__=="__main__":
    asyncio.run(main())
