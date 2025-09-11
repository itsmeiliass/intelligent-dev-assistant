# test_ai.py
import requests
import json

BASE_URL = "http://localhost:8000"

def test_endpoint(endpoint, data):
    """Test an API endpoint"""
    try:
        response = requests.post(
            f"{BASE_URL}{endpoint}",
            headers={"Content-Type": "application/json"},
            data=json.dumps(data)
        )
        print(f"\n=== Testing {endpoint} ===")
        print(f"Status: {response.status_code}")
        print("Response:")
        print(json.dumps(response.json(), indent=2))
        return response.json()
    except Exception as e:
        print(f"Error testing {endpoint}: {e}")
        return None
    


# Test analysis
test_endpoint("/api/analysis/analyze-python", {
    "code": "def add(self, a: float, b: float) -> float:\n    \"\"\"Add two numbers and return result\"\"\"\n    result = a + b\n    self.history.append(f\"add({a}, {b}) = {result}\")\n    return round(result, self._precision)\n\ndef subtract(self, a: float, b: float) -> float:\n    \"\"\"Subtract b from a and return result\"\"\"\n    result = a - b\n    self.history.append(f\"subtract({a}, {b}) = {result}\")\n    return round(result, self._precision)"
})



    