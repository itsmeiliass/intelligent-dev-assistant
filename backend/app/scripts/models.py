# scripts/real_model_test.py
import asyncio
import time
import requests
import json
from datetime import datetime

async def test_model_performance():
    """Test réel des modèles avec votre API"""
    
    models = ["gpt2", "starcoder", "codebert", "starcoder2-3b-finetuned"]
    test_samples = [
        {
            "code": "def calculate_area(width, height):\n    return width * height",
            "function_name": "calculate_area"
        },
        {
            "code": "def factorial(n):\n    if n == 0:\n        return 1\n    return n * factorial(n-1)",
            "function_name": "factorial"
        }
    ]
    
    results = []
    
    for model in models:
        print(f"Testing {model}...")
        model_results = []
        
        for sample in test_samples:
            start_time = time.time()
            
            try:
                # Appel réel à votre API
                response = requests.post(
                    "http://localhost:8000/api/docs/generate-function-doc",
                    json={
                        "function_code": sample["code"],
                        "function_name": sample["function_name"],
                        "model": model  # Vous devrez modifier votre API pour accepter ce paramètre
                    },
                    timeout=30
                )
                
                response_time = time.time() - start_time
                
                if response.status_code == 200:
                    result_data = response.json()
                    # Évaluer la qualité de la réponse
                    quality = evaluate_response_quality(result_data, sample["code"])
                    
                    model_results.append({
                        "function": sample["function_name"],
                        "response_time": response_time,
                        "success": True,
                        "quality_score": quality,
                        "response": result_data
                    })
                else:
                    model_results.append({
                        "function": sample["function_name"],
                        "response_time": response_time,
                        "success": False,
                        "error": f"HTTP {response.status_code}"
                    })
                    
            except Exception as e:
                model_results.append({
                    "function": sample["function_name"],
                    "response_time": time.time() - start_time,
                    "success": False,
                    "error": str(e)
                })
        
        # Calcul des métriques pour ce modèle
        success_count = sum(1 for r in model_results if r["success"])
        success_rate = (success_count / len(model_results)) * 100
        avg_response_time = sum(r["response_time"] for r in model_results if r["success"]) / success_count if success_count > 0 else 0
        avg_quality = sum(r["quality_score"] for r in model_results if r["success"]) / success_count if success_count > 0 else 0
        
        results.append({
            "model": model,
            "success_rate": success_rate,
            "avg_response_time": avg_response_time,
            "avg_quality": avg_quality,
            "details": model_results
        })
    
    return results

def evaluate_response_quality(response, original_code):
    """Évalue la qualité de la réponse (à adapter selon vos critères)"""
    score = 0
    
    if "documentation" in response:
        doc = response["documentation"]
        # Critères de qualité
        if '"""' in doc: score += 25
        if "Args:" in doc: score += 25
        if "Returns:" in doc: score += 25
        if "Examples:" in doc: score += 25
    
    return score

# Exécuter le test
if __name__ == "__main__":
    results = asyncio.run(test_model_performance())
    with open("real_model_test_results.json", "w") as f:
        json.dump(results, f, indent=2)
    print("Test completed! Results saved to real_model_test_results.json")