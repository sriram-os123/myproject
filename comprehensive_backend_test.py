import requests
import sys
import json
from datetime import datetime

class LocatorComprehensiveTester:
    def __init__(self, base_url="https://media-map-finder.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_data = None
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
            "status": "PASSED" if success else "FAILED",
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

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json()
                except:
                    return True, response.text
            else:
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_detail = response.json()
                    error_msg += f" - {error_detail}"
                except:
                    error_msg += f" - {response.text[:200]}"
                
                self.log_test(name, False, error_msg)
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Request failed: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration with new credentials"""
        timestamp = datetime.now().strftime("%H%M%S")
        test_user_data = {
            "name": "Test User",
            "email": f"testuser{timestamp}@locator.com",
            "password": "test123456"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_data = response['user']
            print(f"   📝 Registered user: {self.user_data['email']}")
            return True
        return False

    def test_search_indian_cities(self):
        """Test search for all required Indian cities"""
        cities = ["Mumbai", "Delhi", "Bangalore", "Goa"]
        all_passed = True
        
        for city in cities:
            search_data = {
                "location": city,
                "platforms": ["youtube", "hotels"],
                "max_results": 20
            }
            
            success, response = self.run_test(
                f"Search {city}",
                "POST",
                "search",
                200,
                data=search_data
            )
            
            if success:
                items = response.get('items', [])
                youtube_items = [item for item in items if item['platform'] == 'youtube']
                hotel_items = [item for item in items if item['platform'] == 'hotels']
                
                print(f"   📊 {city}: {len(items)} total ({len(youtube_items)} YouTube, {len(hotel_items)} Hotels)")
                
                # Verify we have both types of content
                if len(youtube_items) == 0 and len(hotel_items) == 0:
                    print(f"   ⚠️  No results found for {city}")
                    all_passed = False
            else:
                all_passed = False
        
        return all_passed

    def test_platform_filtering(self):
        """Test platform-specific searches"""
        # Test YouTube only
        youtube_search = {
            "location": "Mumbai",
            "platforms": ["youtube"],
            "max_results": 10
        }
        
        success, response = self.run_test(
            "YouTube Only Search",
            "POST",
            "search",
            200,
            data=youtube_search
        )
        
        if success:
            items = response.get('items', [])
            youtube_only = all(item['platform'] == 'youtube' for item in items)
            print(f"   🎥 YouTube only: {len(items)} results, all YouTube: {youtube_only}")
        
        # Test Hotels only
        hotels_search = {
            "location": "Mumbai",
            "platforms": ["hotels"],
            "max_results": 10
        }
        
        success2, response2 = self.run_test(
            "Hotels Only Search",
            "POST",
            "search",
            200,
            data=hotels_search
        )
        
        if success2:
            items2 = response2.get('items', [])
            hotels_only = all(item['platform'] == 'hotels' for item in items2)
            print(f"   🏨 Hotels only: {len(items2)} results, all Hotels: {hotels_only}")
        
        return success and success2

    def test_guest_vs_authenticated_search(self):
        """Test search behavior for guest vs authenticated users"""
        # Save current token
        temp_token = self.token
        
        # Test as guest
        self.token = None
        guest_success, guest_response = self.run_test(
            "Guest User Search",
            "POST",
            "search",
            200,
            data={"location": "Paris", "platforms": ["youtube", "hotels"], "max_results": 5}
        )
        
        # Test as authenticated user
        self.token = temp_token
        auth_success, auth_response = self.run_test(
            "Authenticated User Search",
            "POST",
            "search",
            200,
            data={"location": "Tokyo", "platforms": ["youtube", "hotels"], "max_results": 5}
        )
        
        if guest_success and auth_success:
            guest_items = len(guest_response.get('items', []))
            auth_items = len(auth_response.get('items', []))
            print(f"   👤 Guest results: {guest_items}")
            print(f"   🔐 Auth results: {auth_items}")
        
        return guest_success and auth_success

    def test_search_history_functionality(self):
        """Test search history tracking"""
        if not self.token:
            self.log_test("Search History Test", False, "No authentication token")
            return False
        
        # Perform a search to create history
        search_data = {
            "location": "Test Location for History",
            "platforms": ["youtube", "hotels"],
            "max_results": 5
        }
        
        search_success, _ = self.run_test(
            "Create Search History",
            "POST",
            "search",
            200,
            data=search_data
        )
        
        if not search_success:
            return False
        
        # Get search history
        history_success, history_response = self.run_test(
            "Get Search History",
            "GET",
            "search/history",
            200
        )
        
        if history_success:
            history = history_response if isinstance(history_response, list) else []
            print(f"   📚 Search history items: {len(history)}")
            
            # Check if our test search is in history
            test_location_found = any(
                item.get('location') == 'Test Location for History' 
                for item in history
            )
            print(f"   ✅ Test search found in history: {test_location_found}")
            
            return test_location_found
        
        return False

    def run_comprehensive_tests(self):
        """Run comprehensive API tests"""
        print("🚀 Starting Comprehensive Locator API Tests")
        print("=" * 60)
        
        # Test user registration
        if not self.test_user_registration():
            print("❌ Registration failed, stopping tests")
            return 1
        
        # Test search functionality for Indian cities
        print("\n🇮🇳 Testing Indian Cities Search...")
        self.test_search_indian_cities()
        
        # Test platform filtering
        print("\n🔍 Testing Platform Filtering...")
        self.test_platform_filtering()
        
        # Test guest vs authenticated search
        print("\n👥 Testing Guest vs Authenticated Search...")
        self.test_guest_vs_authenticated_search()
        
        # Test search history
        print("\n📚 Testing Search History...")
        self.test_search_history_functionality()
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Comprehensive Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        print(f"🎯 Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All comprehensive tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return 1

def main():
    tester = LocatorComprehensiveTester()
    return tester.run_comprehensive_tests()

if __name__ == "__main__":
    sys.exit(main())