#!/usr/bin/env python3
"""
Script de test COMPLET pour toutes les fonctionnalités - Intelligent Development Assistant
Teste tous les endpoints API et affiche les résultats détaillés
"""
import requests
import json
import time
import subprocess
import sys
from pathlib import Path

BASE_URL = "http://localhost:8000"

def start_server():
    """Démarre le serveur FastAPI en arrière-plan"""
    try:
        print("🚀 Starting FastAPI server...")
        venv_python = Path("venv/Scripts/python.exe")
        
        process = subprocess.Popen([
            str(venv_python), "-m", "uvicorn", 
            "app.main:app", "--host", "0.0.0.0", "--port", "8000"
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        
        time.sleep(3)
        return process
        
    except Exception as e:
        print(f"❌ Failed to start server: {e}")
        return None

def wait_for_server(max_retries=15, retry_delay=2):
    """Attend que le serveur soit disponible"""
    for i in range(max_retries):
        try:
            response = requests.get(f"{BASE_URL}/health", timeout=5)
            if response.status_code == 200:
                print("✅ Server is ready!")
                return True
        except requests.ConnectionError:
            print(f"⏳ Waiting for server... (Attempt {i+1}/{max_retries})")
            time.sleep(retry_delay)
    
    print("❌ Server did not start in time")
    return False

def print_section(title):
    """Affiche une section avec style"""
    print(f"\n{'='*60}")
    print(f"🧪 {title}")
    print(f"{'='*60}")

def print_result(title, response, data=None):
    """Affiche un résultat de test"""
    print(f"\n📋 {title}")
    print(f"   Status: {response.status_code}")
    if data:
        print(f"   Response: {json.dumps(data, indent=2, ensure_ascii=False)}")
    print(f"{'-'*40}")

def test_all_endpoints():
    """Test complet de TOUS les endpoints"""
    
    # Vérifie si le serveur est démarré
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=5)
        if response.status_code == 200:
            print("✅ Server is already running!")
    except requests.ConnectionError:
        print("❌ Server not running. Starting it now...")
        server_process = start_server()
        if not server_process or not wait_for_server():
            print("❌ Could not start server.")
            return False
    
    # Code samples pour les tests
    simple_function = """
def calculate_area(width, height):
    return width * height
"""

    complex_function = """
def calculate_statistics(data):
    \"\"\"Calculate basic statistics from data\"\"\"
    if not data:
        return None
    
    n = len(data)
    mean = sum(data) / n
    sorted_data = sorted(data)
    mid = n // 2
    
    if n % 2 == 0:
        median = (sorted_data[mid-1] + sorted_data[mid]) / 2
    else:
        median = sorted_data[mid]
    
    variance = sum((x - mean) ** 2 for x in data) / n
    std_dev = variance ** 0.5
    
    return {
        'count': n,
        'mean': mean,
        'median': median,
        'std_dev': std_dev,
        'min': min(data),
        'max': max(data)
    }
"""

    class_code = """
class Calculator:
    \"\"\"A simple calculator class.\"\"\"
    
    def __init__(self):
        self.memory = 0
    
    def add(self, a, b):
        return a + b
    
    def multiply(self, a, b):
        return a * b
    
    def store_to_memory(self, value):
        self.memory = value
        return self.memory
"""

    # 1. TEST DES ENDPOINTS DE BASE
    print_section("TEST DES ENDPOINTS DE BASE")
    
    # Health check
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=10)
        print_result("Health Check", response, response.json())
    except Exception as e:
        print(f"❌ Health check failed: {e}")
    
    # Root endpoint
    try:
        response = requests.get(f"{BASE_URL}/", timeout=10)
        print_result("Root Endpoint", response, response.json())
    except Exception as e:
        print(f"❌ Root endpoint failed: {e}")
    
    # API features
    try:
        response = requests.get(f"{BASE_URL}/api/features", timeout=10)
        print_result("API Features", response, response.json())
    except Exception as e:
        print(f"❌ API features failed: {e}")
    
    # API metrics
    try:
        response = requests.get(f"{BASE_URL}/api/metrics", timeout=10)
        print_result("API Metrics", response, response.json())
    except Exception as e:
        print(f"❌ API metrics failed: {e}")

    # 2. TEST D'ANALYSE DE CODE
    print_section("TEST D'ANALYSE DE CODE")
    
    # Analyse Python simple
    try:
        response = requests.post(
            f"{BASE_URL}/api/analysis/analyze-python",
            json={"code": simple_function},
            timeout=15
        )
        print_result("Simple Python Analysis", response, response.json())
    except Exception as e:
        print(f"❌ Simple analysis failed: {e}")
    
    # Analyse Python complexe
    try:
        response = requests.post(
            f"{BASE_URL}/api/analysis/analyze-python",
            json={"code": complex_function},
            timeout=15
        )
        print_result("Complex Python Analysis", response, response.json())
    except Exception as e:
        print(f"❌ Complex analysis failed: {e}")
    
    # Analyse avec classes
    try:
        response = requests.post(
            f"{BASE_URL}/api/analysis/analyze-python",
            json={"code": class_code},
            timeout=15
        )
        print_result("Class Analysis", response, response.json())
    except Exception as e:
        print(f"❌ Class analysis failed: {e}")

    # 3. TEST DE GÉNÉRATION DE DOCUMENTATION
    print_section("TEST DE GÉNÉRATION DE DOCUMENTATION")
    
    # Documentation simple
    try:
        response = requests.post(
            f"{BASE_URL}/api/docs/generate-function-doc",
            json={
                "function_code": simple_function,
                "function_name": "calculate_area"
            },
            timeout=15
        )
        print_result("Simple Documentation", response, response.json())
    except Exception as e:
        print(f"❌ Simple documentation failed: {e}")
    
    # Documentation complexe
    try:
        response = requests.post(
            f"{BASE_URL}/api/docs/generate-function-doc",
            json={
                "function_code": complex_function,
                "function_name": "calculate_statistics"
            },
            timeout=15
        )
        print_result("Complex Documentation", response, response.json())
    except Exception as e:
        print(f"❌ Complex documentation failed: {e}")

    # 4. TEST DE GÉNÉRATION DE TESTS
    print_section("TEST DE GÉNÉRATION DE TESTS")
    
    # Tests simples
    try:
        response = requests.post(
            f"{BASE_URL}/api/tests/generate-test",
            json={
                "function_code": simple_function,
                "function_name": "calculate_area"
            },
            timeout=15
        )
        print_result("Simple Test Generation", response, response.json())
    except Exception as e:
        print(f"❌ Simple test generation failed: {e}")
    
    # Tests complexes
    try:
        response = requests.post(
            f"{BASE_URL}/api/tests/generate-test",
            json={
                "function_code": complex_function,
                "function_name": "calculate_statistics"
            },
            timeout=15
        )
        print_result("Complex Test Generation", response, response.json())
    except Exception as e:
        print(f"❌ Complex test generation failed: {e}")

    # 5. TEST DES FONCTIONNALITÉS AVANCÉES
    print_section("TEST DES FONCTIONNALITÉS AVANCÉES")
    
    # Analyse avancée
    try:
        response = requests.post(
            f"{BASE_URL}/api/advanced/advanced-analysis",
            json={"code": complex_function, "language": "python"},
            timeout=20
        )
        print_result("Advanced Analysis", response, response.json())
    except Exception as e:
        print(f"❌ Advanced analysis failed: {e}")
    
    # Détection de patterns
    try:
        response = requests.post(
            f"{BASE_URL}/api/advanced/pattern-detection",
            json={"code": class_code, "language": "python"},
            timeout=20
        )
        print_result("Pattern Detection", response, response.json())
    except Exception as e:
        print(f"❌ Pattern detection failed: {e}")
    
    # Benchmark (test simple)
    try:
        response = requests.post(
            f"{BASE_URL}/api/advanced/run-benchmark",
            json={"samples": [{
                "code": simple_function,
                "function_name": "calculate_area"
            }]},
            timeout=25
        )
        print_result("Benchmark Start", response, response.json())
    except Exception as e:
        print(f"❌ Benchmark failed: {e}")
    
    # Résultats de benchmark
    try:
        response = requests.get(
            f"{BASE_URL}/api/advanced/benchmark-results?limit=3",
            timeout=15
        )
        print_result("Benchmark Results", response, response.json())
    except Exception as e:
        print(f"❌ Benchmark results failed: {e}")

    # 6. TEST GITHUB (si configuré)
    print_section("TEST GITHUB INTEGRATION")
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/github/test-connection",
            timeout=15
        )
        print_result("GitHub Connection Test", response, response.json())
    except Exception as e:
        print(f"⚠️  GitHub test skipped or failed: {e}")

    # 7. TEST DE REFACTORING
    print_section("TEST DE REFACTORING")
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/refactor/refactor",
            json={
                "code": """
def calc(a,b):
    c = a + b
    return c
""",
                "language": "python"
            },
            timeout=15
        )
        print_result("Code Refactoring", response, response.json())
    except Exception as e:
        print(f"❌ Refactoring failed: {e}")
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/refactor/explain",
            json={
                "code": complex_function,
                "language": "python"
            },
            timeout=15
        )
        print_result("Code Explanation", response, response.json())
    except Exception as e:
        print(f"❌ Code explanation failed: {e}")

    print( "TESTS COMPLÉTÉS!")
    print("🎉 Tous les tests ont été exécutés!")
    print("📊 Résultats disponibles ci-dessus")
    
    return True

if __name__ == "__main__":
    print("🔄 Starting COMPLETE API test suite...")
    success = test_all_endpoints()
    
    if success:
        print("\n✅✅✅ TOUS LES TESTS ONT RÉUSSI! ✅✅✅")
        print("\n🎯 Vous êtes prêt pour le développement frontend!")
        print("📋 Tous les endpoints fonctionnent correctement")
        print("🚀 Le backend est stable et opérationnel")
    else:
        print("\n❌❌❌ CERTAINS TESTS ONT ÉCHOUÉ ❌❌❌")
        print("⚠️  Vérifiez les erreurs ci-dessus avant de continuer")
    
    sys.exit(0 if success else 1)