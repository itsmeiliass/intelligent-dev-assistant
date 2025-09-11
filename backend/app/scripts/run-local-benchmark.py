import sys, os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

import asyncio
import json
import statistics
from datetime import datetime
from pathlib import Path
from app.services.ai_service import AIService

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


# ----------------- BENCHMARK --------------------
def enrich_results(model_results):
    """Compute advanced metrics"""
    detailed = model_results["detailed_results"]
    times = [r["result"]["generation_time"] for r in detailed if r["result"]["success"] and r["result"]["is_valid"]]
    qualities = [r["result"]["quality_score"] for r in detailed if r["result"]["success"] and r["result"]["is_valid"]]
    invalids = [r for r in detailed if not r["result"].get("is_valid")]
    doc_success = sum(1 for r in detailed if r["expected_type"] == "documentation" and r["result"]["is_valid"])
    test_success = sum(1 for r in detailed if r["expected_type"] == "test" and r["result"]["is_valid"])

    model_results.update({
        "invalid_cases": len(invalids),
        "avg_quality_score": sum(qualities)/len(qualities) if qualities else 0,
        "min_quality": min(qualities) if qualities else 0,
        "max_quality": max(qualities) if qualities else 0,
        "stddev_time": statistics.stdev(times) if len(times)>1 else 0,
        "doc_success": doc_success,
        "test_success": test_success,
        "coverage": {
            "doc": f"{doc_success}/{sum(1 for r in detailed if r['expected_type']=='documentation')}",
            "test": f"{test_success}/{sum(1 for r in detailed if r['expected_type']=='test')}"
        }
    })
    return model_results


async def comprehensive_model_benchmark():
    test_cases = get_test_cases()
    models_to_test = ["gpt2", "starcoder", "codebert"]
    results = {}
    ai_service = AIService()

    for model_name in models_to_test:
        print(f"\n🚀 Starting benchmark for {model_name}...")
        if not ai_service.load_model(model_name):
            print(f"❌ Failed to load {model_name}")
            continue

        model_results = ai_service.run_model_benchmark(test_cases, model_name)
        results[model_name] = enrich_results(model_results)

        print(f"✅ {model_name} benchmark completed: {results[model_name]['success_rate']:.1f}% success | "
              f"invalid cases: {results[model_name]['invalid_cases']} | coverage: {results[model_name]['coverage']}")

    return results


async def main():
    print("🤖 Running Local Model Benchmark")
    results = await comprehensive_model_benchmark()

    Path("benchmarks").mkdir(exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    out_file = f"benchmarks/local_model_benchmark_{timestamp}.json"
    with open(out_file, 'w') as f:
        json.dump(results, f, indent=2)

    print(f"\n🎉 Benchmark completed! Results saved to {out_file}\n")
    print("📊 Summary:")
    for model, data in results.items():
        print(f"{model.upper():<10} | Success: {data['success_rate']:.1f}% | Avg time: {data['avg_generation_time']:.2f}s | "
              f"Avg quality: {data['avg_quality_score']:.1f} | Invalid cases: {data['invalid_cases']} | Coverage: {data['coverage']}")


if __name__ == "__main__":
    asyncio.run(main())
