import requests
import sys
import json
from datetime import datetime

class LocatorAPITester:
    def __init__(self, base_url="https://media-map-finder.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            details = ""
            
            if not success:
                details = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_data = response.json()
                    details += f" - {error_data.get('detail', 'No error details')}"
                except:
                    details += f" - Response: {response.text[:200]}"
            
            self.log_test(name, success, details)
            
            if success:
                try:
                    return response.json()
                except:
                    return {"status": "success"}
            else:
                return {}

        except Exception as e:
            error_msg = f"Request failed: {str(e)}"
            print(f"   Error: {error_msg}")
            self.log_test(name, False, error_msg)
            return {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_user_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime("%H%M%S")
        test_data = {
            "name": "Test User",
            "email": f"test_{timestamp}@locator.com",
            "password": "test123456"
        }
        
        response = self.run_test("User Registration", "POST", "auth/register", 200, test_data)
        
        if response and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_user_login(self):
        """Test user login with test credentials"""
        login_data = {
            "email": "test@locator.com",
            "password": "test123456"
        }
        
        response = self.run_test("User Login", "POST", "auth/login", 200, login_data)
        
        if response and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_get_current_user(self):
        """Test get current user endpoint"""
        if not self.token:
            self.log_test("Get Current User", False, "No token available")
            return False
            
        response = self.run_test("Get Current User", "GET", "auth/me", 200)
        return bool(response and 'email' in response)

    def test_search_without_api_keys(self):
        """Test search functionality without API keys"""
        search_data = {
            "location": "Paris",
            "platforms": ["youtube", "twitter"],
            "max_results": 10
        }
        
        response = self.run_test("Search Without API Keys", "POST", "search", 200, search_data)
        
        if response:
            print(f"   Results count: {len(response.get('items', []))}")
            return True
        return False

    def test_search_with_invalid_location(self):
        """Test search with invalid/empty location"""
        search_data = {
            "location": "",
            "platforms": ["youtube", "twitter"],
            "max_results": 10
        }
        
        # This should still return 200 but with empty results
        response = self.run_test("Search Empty Location", "POST", "search", 200, search_data)
        return bool(response)

    def test_search_history_unauthorized(self):
        """Test search history without authentication"""
        # Temporarily remove token
        temp_token = self.token
        self.token = None
        
        response = self.run_test("Search History Unauthorized", "GET", "search/history", 401)
        
        # Restore token
        self.token = temp_token
        return response == {}

    def test_search_history_authorized(self):
        """Test search history with authentication"""
        if not self.token:
            self.log_test("Search History Authorized", False, "No token available")
            return False
            
        response = self.run_test("Search History Authorized", "GET", "search/history", 200)
        
        if response and isinstance(response, list):
            print(f"   History items: {len(response)}")
            return True
        return False

    def test_invalid_endpoints(self):
        """Test invalid endpoints return 404"""
        response = self.run_test("Invalid Endpoint", "GET", "nonexistent", 404)
        return response == {}

    def test_cors_headers(self):
        """Test CORS headers are present"""
        try:
            response = requests.options(f"{self.api_url}/", timeout=10)
            cors_header = response.headers.get('Access-Control-Allow-Origin')
            
            if cors_header:
                self.log_test("CORS Headers", True, f"CORS origin: {cors_header}")
                return True
            else:
                self.log_test("CORS Headers", False, "No CORS headers found")
                return False
        except Exception as e:
            self.log_test("CORS Headers", False, f"Request failed: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting Locator Backend API Tests")
        print(f"📍 Testing against: {self.base_url}")
        print("=" * 60)

        # Test basic connectivity
        self.test_root_endpoint()
        
        # Test authentication flow
        # Try login first with test credentials
        login_success = self.test_user_login()
        
        # If login fails, try registration
        if not login_success:
            print("\n📝 Login failed, trying registration...")
            self.test_user_registration()
        
        # Test authenticated endpoints
        self.test_get_current_user()
        
        # Test search functionality
        self.test_search_without_api_keys()
        self.test_search_with_invalid_location()
        
        # Test search history
        self.test_search_history_unauthorized()
        self.test_search_history_authorized()
        
        # Test error cases
        self.test_invalid_endpoints()
        
        # Test CORS
        self.test_cors_headers()

        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"Total tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        # Print failed tests
        failed_tests = [t for t in self.test_results if not t['success']]
        if failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in failed_tests:
                print(f"   • {test['test']}: {test['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = LocatorAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())