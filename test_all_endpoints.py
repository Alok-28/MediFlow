"""
MediFlow API Endpoint Testing Script
Run this to verify all endpoints are working before deployment
"""
import requests
import json
from typing import Dict, Any

# Configuration
BASE_URL = "http://localhost:8000/api"
HEALTH_URL = "http://localhost:8000/health"

# Test credentials
TEST_USERS = {
    "patient": {
        "email": "patient_test@example.com",
        "password": "Test123!@#",
        "full_name": "Test Patient",
        "phone": "1234567890",
        "role": "patient"
    },
    "doctor": {
        "email": "doctor_test@example.com",
        "password": "Test123!@#",
        "full_name": "Test Doctor",
        "phone": "1234567891",
        "role": "doctor"
    },
    "receptionist": {
        "email": "receptionist_test@example.com",
        "password": "Test123!@#",
        "full_name": "Test Receptionist",
        "phone": "1234567892",
        "role": "receptionist"
    }
}

# Results tracking
results = {
    "passed": 0,
    "failed": 0,
    "skipped": 0,
    "details": []
}

def print_header(text: str):
    """Print formatted header"""
    print(f"\n{'='*60}")
    print(f"  {text}")
    print('='*60)

def print_result(endpoint: str, method: str, status: str, message: str = ""):
    """Print test result"""
    symbols = {
        "PASS": "✅",
        "FAIL": "❌",
        "SKIP": "⏭️"
    }
    
    symbol = symbols.get(status, "❓")
    print(f"{symbol} {method} {endpoint} - {status}")
    if message:
        print(f"   └─ {message}")
    
    results["details"].append({
        "endpoint": endpoint,
        "method": method,
        "status": status,
        "message": message
    })
    
    if status == "PASS":
        results["passed"] += 1
    elif status == "FAIL":
        results["failed"] += 1
    else:
        results["skipped"] += 1

def test_endpoint(method: str, endpoint: str, headers: Dict = None, json_data: Dict = None, 
                  expected_status: int = 200, description: str = "") -> bool:
    """Test a single endpoint"""
    try:
        url = f"{BASE_URL}{endpoint}"
        
        if method == "GET":
            response = requests.get(url, headers=headers)
        elif method == "POST":
            response = requests.post(url, headers=headers, json=json_data)
        elif method == "PATCH":
            response = requests.patch(url, headers=headers, json=json_data)
        elif method == "DELETE":
            response = requests.delete(url, headers=headers)
        else:
            print_result(endpoint, method, "FAIL", f"Unknown method: {method}")
            return False
        
        if response.status_code == expected_status:
            print_result(endpoint, method, "PASS", description)
            return True
        else:
            print_result(endpoint, method, "FAIL", 
                        f"Expected {expected_status}, got {response.status_code}: {response.text[:100]}")
            return False
            
    except Exception as e:
        print_result(endpoint, method, "FAIL", f"Exception: {str(e)[:100]}")
        return False

def register_and_login(role: str) -> str:
    """Register a user and return access token"""
    user_data = TEST_USERS[role]
    
    # Try to register (may fail if user exists, which is OK)
    try:
        register_response = requests.post(f"{BASE_URL}/auth/register", json=user_data)
        if register_response.status_code == 200:
            return register_response.json()["access_token"]
    except:
        pass
    
    # Try to login
    try:
        login_response = requests.post(f"{BASE_URL}/auth/login", json={
            "email": user_data["email"],
            "password": user_data["password"]
        })
        if login_response.status_code == 200:
            return login_response.json()["access_token"]
    except Exception as e:
        print(f"❌ Failed to login as {role}: {str(e)}")
        return None

def main():
    """Run all tests"""
    print_header("🏥 MEDIFLOW API ENDPOINT TESTING")
    
    # 1. Health Check Endpoints
    print_header("1. Health Check Endpoints")
    # Health endpoints are not under /api prefix
    try:
        response = requests.get(f"{HEALTH_URL}")
        if response.status_code == 200:
            print_result("/health", "GET", "PASS", "Basic health check")
        else:
            print_result("/health", "GET", "FAIL", f"Got {response.status_code}")
    except Exception as e:
        print_result("/health", "GET", "FAIL", str(e))
    
    try:
        response = requests.get(f"{HEALTH_URL}/database")
        if response.status_code == 200:
            print_result("/health/database", "GET", "PASS", "Database connectivity")
        else:
            print_result("/health/database", "GET", "FAIL", f"Got {response.status_code}")
    except Exception as e:
        print_result("/health/database", "GET", "FAIL", str(e))
    
    # 2. Authentication Endpoints
    print_header("2. Authentication Endpoints")
    
    # Test registration
    new_patient = {
        "email": f"test_{int(__import__('time').time())}@example.com",
        "password": "Test123!@#",
        "full_name": "New Test User",
        "phone": "9999999999",
        "role": "patient"
    }
    test_endpoint("POST", "/auth/register", json_data=new_patient, 
                  expected_status=200, description="User registration")
    
    # Get tokens for each role
    print("\n📝 Getting authentication tokens for each role...")
    tokens = {}
    for role in ["patient", "doctor", "receptionist"]:
        token = register_and_login(role)
        if token:
            tokens[role] = token
            print(f"✅ Got token for {role}")
        else:
            print(f"❌ Failed to get token for {role}")
    
    if not tokens:
        print("\n❌ CRITICAL: No authentication tokens obtained. Cannot proceed with API tests.")
        print("   Please ensure:")
        print("   1. Backend server is running on http://localhost:8000")
        print("   2. Database connection is working")
        print("   3. Test users can be created")
        return
    
    # 3. Patient Endpoints
    print_header("3. Patient Endpoints")
    if "receptionist" in tokens:
        headers = {"Authorization": f"Bearer {tokens['receptionist']}"}
        test_endpoint("GET", "/patients/", headers=headers, description="List patients (receptionist)")
    else:
        print_result("/patients/", "GET", "SKIP", "No receptionist token")
    
    # 4. Doctor Endpoints
    print_header("4. Doctor Endpoints")
    test_endpoint("GET", "/doctors/", description="List doctors (public)")
    
    # 5. Appointment Endpoints
    print_header("5. Appointment Endpoints")
    if "patient" in tokens:
        headers = {"Authorization": f"Bearer {tokens['patient']}"}
        test_endpoint("GET", "/appointments/", headers=headers, description="List appointments (patient)")
    else:
        print_result("/appointments/", "GET", "SKIP", "No patient token")
    
    # 6. Prescription Endpoints
    print_header("6. Prescription Endpoints")
    if "doctor" in tokens:
        headers = {"Authorization": f"Bearer {tokens['doctor']}"}
        test_endpoint("GET", "/prescriptions/", headers=headers, description="List prescriptions (doctor)")
    else:
        print_result("/prescriptions/", "GET", "SKIP", "No doctor token")
    
    if "patient" in tokens:
        headers = {"Authorization": f"Bearer {tokens['patient']}"}
        test_endpoint("GET", "/prescriptions/", headers=headers, description="List prescriptions (patient)")
    
    # 7. Clinic Endpoints
    print_header("7. Clinic Endpoints")
    test_endpoint("GET", "/clinics/", description="List clinics")
    
    # Print Summary
    print_header("📊 TEST SUMMARY")
    print(f"✅ Passed:  {results['passed']}")
    print(f"❌ Failed:  {results['failed']}")
    print(f"⏭️  Skipped: {results['skipped']}")
    print(f"📝 Total:   {results['passed'] + results['failed'] + results['skipped']}")
    
    # Calculate success rate
    total_tests = results['passed'] + results['failed']
    if total_tests > 0:
        success_rate = (results['passed'] / total_tests) * 100
        print(f"\n🎯 Success Rate: {success_rate:.1f}%")
        
        if success_rate >= 90:
            print("\n✅ EXCELLENT! System is ready for deployment.")
        elif success_rate >= 70:
            print("\n⚠️  GOOD, but some issues need attention before deployment.")
        else:
            print("\n❌ CRITICAL ISSUES - Do not deploy yet!")
    
    # Failed tests details
    if results['failed'] > 0:
        print_header("❌ Failed Tests Details")
        for detail in results['details']:
            if detail['status'] == 'FAIL':
                print(f"• {detail['method']} {detail['endpoint']}")
                print(f"  └─ {detail['message']}")
    
    print("\n" + "="*60 + "\n")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⏹️  Testing interrupted by user")
    except Exception as e:
        print(f"\n\n❌ Fatal error: {str(e)}")
