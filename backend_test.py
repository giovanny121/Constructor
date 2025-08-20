#!/usr/bin/env python3
"""
Embassy of Democratic Republic of Congo - Backend API Testing
Tests all API endpoints for functionality and integration
"""

import requests
import sys
import json
from datetime import datetime, timedelta
import uuid

class EmbassyAPITester:
    def __init__(self, base_url="https://drc-italy-portal.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_appointment_id = None
        self.test_contact_id = None

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        if details and success:
            print(f"   Details: {details}")

    def test_health_check(self):
        """Test basic API health check"""
        try:
            response = requests.get(f"{self.api_url}/", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Message: {data.get('message', 'No message')}"
            self.log_test("Health Check (GET /api/)", success, details)
            return success
        except Exception as e:
            self.log_test("Health Check (GET /api/)", False, str(e))
            return False

    def test_get_services(self):
        """Test embassy services endpoint"""
        try:
            response = requests.get(f"{self.api_url}/services", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                services = response.json()
                details += f", Services count: {len(services)}"
                # Verify expected services exist
                service_ids = [s.get('id') for s in services]
                expected_services = ['visa', 'passport', 'consular', 'business', 'emergency', 'cultural']
                missing_services = [s for s in expected_services if s not in service_ids]
                if missing_services:
                    success = False
                    details += f", Missing services: {missing_services}"
                else:
                    details += f", All expected services present: {service_ids}"
            
            self.log_test("Get Embassy Services (GET /api/services)", success, details)
            return success
        except Exception as e:
            self.log_test("Get Embassy Services (GET /api/services)", False, str(e))
            return False

    def test_create_service_request(self):
        """Test service request creation"""
        try:
            # Generate unique test data
            timestamp = datetime.now().strftime("%H%M%S")
            test_data = {
                "service_type": "visa",
                "full_name": f"Test User {timestamp}",
                "email": f"test{timestamp}@example.com",
                "phone": f"+39 123 456 {timestamp[-3:]}",
                "nationality": "Italian",
                "passport_number": f"IT{timestamp}789",
                "purpose": "Tourism to Democratic Republic of Congo"
            }
            
            response = requests.post(
                f"{self.api_url}/service-requests", 
                json=test_data,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                result = response.json()
                self.test_service_request_id = result.get('request_id')
                ref_number = result.get('reference_number')
                details += f", Reference: {ref_number}, Request ID: {self.test_service_request_id}"
            else:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data}"
                except:
                    details += f", Response: {response.text[:200]}"
            
            self.log_test("Create Service Request (POST /api/service-requests)", success, details)
            return success
        except Exception as e:
            self.log_test("Create Service Request (POST /api/service-requests)", False, str(e))
            return False

    def test_contact_form(self):
        """Test contact form submission"""
        try:
            timestamp = datetime.now().strftime("%H%M%S")
            test_data = {
                "type": "general",
                "full_name": f"Contact Test {timestamp}",
                "email": f"contact{timestamp}@example.com",
                "phone": f"+39 123 456 {timestamp[-3:]}",
                "subject": "Test Contact Form",
                "message": "This is a test message from the contact form",
                "department": "general",
                "priority": "normal"
            }
            
            response = requests.post(
                f"{self.api_url}/contact",
                json=test_data,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                result = response.json()
                ref_number = result.get('reference_number')
                details += f", Reference: {ref_number}, Message: {result.get('message', 'No message')}"
            else:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data}"
                except:
                    details += f", Response: {response.text[:200]}"
            
            self.log_test("Contact Form (POST /api/contact)", success, details)
            return success
        except Exception as e:
            self.log_test("Contact Form (POST /api/contact)", False, str(e))
            return False

    def test_available_slots(self):
        """Test available appointment slots"""
        try:
            response = requests.get(f"{self.api_url}/available-slots?service_type=visa", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                slots = response.json()
                if isinstance(slots, dict):
                    total_slots = sum(len(day_slots) for day_slots in slots.values())
                    details += f", Available slots: {total_slots} across {len(slots)} dates"
                else:
                    details += f", Unexpected response format: {type(slots)}"
            else:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data}"
                except:
                    details += f", Response: {response.text[:200]}"
            
            self.log_test("Available Slots (GET /api/available-slots)", success, details)
            return success
        except Exception as e:
            self.log_test("Available Slots (GET /api/available-slots)", False, str(e))
            return False

    def test_analytics_overview(self):
        """Test analytics overview endpoint"""
        try:
            response = requests.get(f"{self.api_url}/analytics/overview", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                analytics = response.json()
                if 'service_requests' in analytics and 'contacts' in analytics:
                    sr = analytics['service_requests']
                    contacts = analytics['contacts']
                    details += f", Service requests: {sr.get('total', 0)}, Contacts: {contacts.get('total', 0)}"
                else:
                    details += f", Missing expected analytics sections"
            else:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data}"
                except:
                    details += f", Response: {response.text[:200]}"
            
            self.log_test("Analytics Overview (GET /api/analytics/overview)", success, details)
            return success
        except Exception as e:
            self.log_test("Analytics Overview (GET /api/analytics/overview)", False, str(e))
            return False

    def test_get_news(self):
        """Test news endpoint"""
        try:
            # Test with different languages
            languages = ['en', 'fr', 'it']
            all_success = True
            all_details = []
            
            for lang in languages:
                response = requests.get(f"{self.api_url}/news?language={lang}&limit=5", timeout=10)
                success = response.status_code == 200
                
                if success:
                    news_items = response.json()
                    all_details.append(f"{lang}: {len(news_items)} items")
                else:
                    all_success = False
                    all_details.append(f"{lang}: Failed ({response.status_code})")
            
            details = f"Status checks: {', '.join(all_details)}"
            self.log_test("Get News (GET /api/news)", all_success, details)
            return all_success
        except Exception as e:
            self.log_test("Get News (GET /api/news)", False, str(e))
            return False

    def test_admin_login(self):
        """Test admin authentication"""
        try:
            credentials = {
                "username": "admin",
                "password": "DRC2024Embassy!"
            }
            
            response = requests.post(
                f"{self.api_url}/auth/login",
                json=credentials,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                result = response.json()
                self.admin_token = result.get('access_token')
                details += f", Token received: {'Yes' if self.admin_token else 'No'}"
                details += f", Token type: {result.get('token_type', 'Unknown')}"
            else:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data}"
                except:
                    details += f", Response: {response.text[:200]}"
            
            self.log_test("Admin Login (POST /api/auth/login)", success, details)
            return success
        except Exception as e:
            self.log_test("Admin Login (POST /api/auth/login)", False, str(e))
            return False

    def test_admin_dashboard(self):
        """Test admin dashboard"""
        if not self.admin_token:
            self.log_test("Admin Dashboard (GET /api/admin/dashboard)", False, "No admin token available")
            return False
        
        try:
            headers = {"Authorization": f"Bearer {self.admin_token}"}
            response = requests.get(
                f"{self.api_url}/admin/dashboard",
                headers=headers,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                dashboard = response.json()
                details += f", Dashboard sections: {list(dashboard.keys())}"
            else:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data}"
                except:
                    details += f", Response: {response.text[:200]}"
            
            self.log_test("Admin Dashboard (GET /api/admin/dashboard)", success, details)
            return success
        except Exception as e:
            self.log_test("Admin Dashboard (GET /api/admin/dashboard)", False, str(e))
            return False

    def test_admin_service_requests(self):
        """Test admin service requests retrieval"""
        if not self.admin_token:
            self.log_test("Admin Service Requests (GET /api/admin/service-requests)", False, "No admin token available")
            return False
        
        try:
            headers = {"Authorization": f"Bearer {self.admin_token}"}
            response = requests.get(
                f"{self.api_url}/admin/service-requests",
                headers=headers,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                requests_data = response.json()
                details += f", Service requests count: {len(requests_data)}"
                # Check if our test request is in the list
                if self.test_service_request_id:
                    found_test_request = any(
                        req.get('id') == self.test_service_request_id for req in requests_data
                    )
                    details += f", Test request found: {found_test_request}"
            else:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data}"
                except:
                    details += f", Response: {response.text[:200]}"
            
            self.log_test("Admin Service Requests (GET /api/admin/service-requests)", success, details)
            return success
        except Exception as e:
            self.log_test("Admin Service Requests (GET /api/admin/service-requests)", False, str(e))
            return False

    def run_all_tests(self):
        """Run all API tests in sequence"""
        print("🚀 Starting Embassy API Testing...")
        print(f"🌐 Testing against: {self.base_url}")
        print("=" * 60)
        
        # Public endpoints
        self.test_health_check()
        self.test_get_services()
        self.test_create_service_request()
        self.test_available_slots()
        self.test_get_news()
        self.test_contact_form()
        self.test_analytics_overview()
        
        # Admin endpoints
        if self.test_admin_login():
            self.test_admin_dashboard()
            self.test_admin_service_requests()
        
        # Summary
        print("=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed! Backend API is working correctly.")
            return 0
        else:
            failed_tests = self.tests_run - self.tests_passed
            print(f"⚠️  {failed_tests} test(s) failed. Please check the issues above.")
            return 1

def main():
    """Main test execution"""
    tester = EmbassyAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())