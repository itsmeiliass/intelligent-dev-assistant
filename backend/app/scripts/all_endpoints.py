#!/usr/bin/env python3
"""
COMPREHENSIVE ENDPOINT TEST - RULE-BASED ONLY
"""
import requests
import time

BASE_URL = "http://localhost:8000"

def test_endpoint(name, url, method="GET", json_data=None, expected_code=200):
    """Test a single endpoint"""
    try:
        if method == "POST":
            response = requests.post(url, json=json_data, timeout=10)
        else:
            response = requests.get(url, timeout=10)
        
        success = response.status_code == expected_code
        print(f"   {'✅' if success else '❌'} {name}: {response.status_code}")
        
        if not success:
            print(f"      Error: {response.text}")
        
        return success
        
    except Exception as e:
        print(f"   ❌ {name}: Failed - {e}")
        return False

def main():
    print("🧪 Testing ALL Endpoints (Rule-Based Mode)...")
    
    test_code = """
def calculate_area(width, height):
    return width * height

class Calculator:
    def add(self, a, b):
        return a + b
    """
    
    # Test basic endpoints
    print("\n📋 Basic Endpoints:")
    test_endpoint("Health Check", f"{BASE_URL}/health")
    test_endpoint("Root", f"{BASE_URL}/")
    test_endpoint("Features", f"{BASE_URL}/api/features")
    test_endpoint("Metrics", f"{BASE_URL}/api/metrics")
    
    # Test analysis endpoints
    print("\n🔍 Analysis Endpoints:")
    test_endpoint("Python Analysis", f"{BASE_URL}/api/analysis/analyze-python", 
                 "POST", {"code": test_code})
    
    # Test documentation endpoints (should use rule-based)
    print("\n📝 Documentation Endpoints:")
    test_endpoint("Generate Doc", f"{BASE_URL}/api/docs/generate-function-doc", 
                 "POST", {"function_code": test_code, "function_name": "calculate_area"})
    
    # Test test generation endpoints (should use rule-based)
    print("\n🧪 Test Generation Endpoints:")
    test_endpoint("Generate Test", f"{BASE_URL}/api/tests/generate-test", 
                 "POST", {"function_code": test_code, "function_name": "calculate_area"})
    
    # Test advanced endpoints
    print("\n🚀 Advanced Endpoints:")
    test_endpoint("Advanced Analysis", f"{BASE_URL}/api/advanced/advanced-analysis", 
                 "POST", {"code": test_code, "language": "python"})
    test_endpoint("Pattern Detection", f"{BASE_URL}/api/advanced/pattern-detection", 
                 "POST", {"code": test_code, "language": "python"})
    
    # Test refactor endpoints (now with rule-based)
    print("\n🔧 Refactor Endpoints:")
    test_endpoint("Refactor Code", f"{BASE_URL}/api/refactor/refactor", 
                 "POST", {"code": test_code, "language": "python"})
    test_endpoint("Explain Code", f"{BASE_URL}/api/refactor/explain", 
                 "POST", {"code": test_code, "language": "python"})
    
    print("\n🎯 Test completed! All endpoints should work with rule-based fallbacks.")

if __name__ == "__main__":
    main()