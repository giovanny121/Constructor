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
        """Test API health check endpoint"""
        try:
            response = requests.get(f"{self.api_url}/health", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Response: {data}"
            self.log_test("Health Check (GET /api/health)", success, details)
            return success
        except Exception as e:
            self.log_test("Health Check (GET /api/health)", False, str(e))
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
                # Check if we have the expected default services
                if len(services) >= 2:
                    details += f", Services available"
                else:
                    details += f", Warning: Expected at least 2 services"
            
            self.log_test("Get Embassy Services (GET /api/services)", success, details)
            return success
        except Exception as e:
            self.log_test("Get Embassy Services (GET /api/services)", False, str(e))
            return False

    def test_get_news(self):
        """Test news endpoint with different parameters"""
        try:
            # Test basic news endpoint
            response = requests.get(f"{self.api_url}/news", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                news_items = response.json()
                details += f", News count: {len(news_items)}"
                
                # Test with language parameter
                response_fr = requests.get(f"{self.api_url}/news?language=fr", timeout=10)
                response_en = requests.get(f"{self.api_url}/news?language=en", timeout=10)
                
                if response_fr.status_code == 200 and response_en.status_code == 200:
                    details += f", Language support: OK"
                else:
                    details += f", Language support: Issues"
                
                # Test with featured parameter
                response_featured = requests.get(f"{self.api_url}/news?featured=true", timeout=10)
                if response_featured.status_code == 200:
                    featured_news = response_featured.json()
                    details += f", Featured news: {len(featured_news)}"
            
            self.log_test("Get News (GET /api/news)", success, details)
            return success
        except Exception as e:
            self.log_test("Get News (GET /api/news)", False, str(e))
            return False

    def test_get_news_detail(self):
        """Test news detail endpoint with seeded content"""
        try:
            # First get news list to find a seeded article
            response = requests.get(f"{self.api_url}/news", timeout=10)
            if response.status_code != 200:
                self.log_test("Get News Detail (GET /api/news/{slug_or_id})", False, "Could not fetch news list")
                return False
            
            news_items = response.json()
            if not news_items:
                self.log_test("Get News Detail (GET /api/news/{slug_or_id})", False, "No news items found")
                return False
            
            # Test with first news item slug
            first_news = news_items[0]
            slug = first_news.get('slug')
            news_id = first_news.get('id')
            
            success = True
            details = ""
            
            # Test with slug
            if slug:
                response_slug = requests.get(f"{self.api_url}/news/{slug}", timeout=10)
                slug_success = response_slug.status_code == 200
                details += f"Slug test: {response_slug.status_code}"
                if not slug_success:
                    success = False
            
            # Test with ID
            if news_id:
                response_id = requests.get(f"{self.api_url}/news/{news_id}", timeout=10)
                id_success = response_id.status_code == 200
                details += f", ID test: {response_id.status_code}"
                if not id_success:
                    success = False
            
            self.log_test("Get News Detail (GET /api/news/{slug_or_id})", success, details)
            return success
        except Exception as e:
            self.log_test("Get News Detail (GET /api/news/{slug_or_id})", False, str(e))
            return False

    def test_get_tourism_attractions(self):
        """Test tourism attractions endpoint"""
        try:
            response = requests.get(f"{self.api_url}/tourism-attractions", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                attractions = response.json()
                details += f", Attractions count: {len(attractions)}"
                
                # Test with language parameter
                response_lang = requests.get(f"{self.api_url}/tourism-attractions?language=en", timeout=10)
                if response_lang.status_code == 200:
                    details += f", Language support: OK"
                
                # Test with category parameter
                response_cat = requests.get(f"{self.api_url}/tourism-attractions?category=wildlife", timeout=10)
                if response_cat.status_code == 200:
                    details += f", Category filter: OK"
            
            self.log_test("Get Tourism Attractions (GET /api/tourism-attractions)", success, details)
            return success
        except Exception as e:
            self.log_test("Get Tourism Attractions (GET /api/tourism-attractions)", False, str(e))
            return False

    def test_contact_form(self):
        """Test contact form submission including spam detection"""
        try:
            timestamp = datetime.now().strftime("%H%M%S")
            
            # Test normal contact submission
            normal_data = {
                "type": "general",
                "full_name": f"Marco Rossi {timestamp}",
                "email": f"marco.rossi{timestamp}@example.com",
                "phone": f"+39 123 456 {timestamp[-3:]}",
                "subject": "Richiesta informazioni visto",
                "message": "Buongiorno, vorrei informazioni sui requisiti per il visto turistico.",
                "department": "general",
                "priority": "normal",
                "language": "it"
            }
            
            response = requests.post(
                f"{self.api_url}/contact",
                json=normal_data,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Normal submission - Status: {response.status_code}"
            
            if success:
                result = response.json()
                ref_number = result.get('reference_number')
                details += f", Reference: {ref_number}"
                
                # Test spam detection (subject with 'http')
                spam_data = normal_data.copy()
                spam_data['subject'] = "Check this http://spam-link.com"
                spam_data['email'] = f"spam{timestamp}@example.com"
                
                spam_response = requests.post(
                    f"{self.api_url}/contact",
                    json=spam_data,
                    timeout=10
                )
                
                if spam_response.status_code == 200:
                    spam_result = spam_response.json()
                    details += f", Spam test: {spam_response.status_code}"
                else:
                    details += f", Spam test failed: {spam_response.status_code}"
            
            self.log_test("Contact Form (POST /api/contact)", success, details)
            return success
        except Exception as e:
            self.log_test("Contact Form (POST /api/contact)", False, str(e))
            return False

    def test_appointments(self):
        """Test appointment booking"""
        try:
            timestamp = datetime.now().strftime("%H%M%S")
            tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
            
            appointment_data = {
                "date": tomorrow,
                "time": "10:00",
                "service_id": "visa",
                "client_name": f"Giuseppe Verdi {timestamp}",
                "client_email": f"giuseppe.verdi{timestamp}@example.com",
                "client_phone": f"+39 123 456 {timestamp[-3:]}",
                "notes": "Appuntamento per visto turistico"
            }
            
            response = requests.post(
                f"{self.api_url}/appointments",
                json=appointment_data,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                result = response.json()
                self.test_appointment_id = result.get('appointment_id')
                details += f", Appointment ID: {self.test_appointment_id}"
                details += f", Status: {result.get('status')}"
            else:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data}"
                except:
                    details += f", Response: {response.text[:200]}"
            
            self.log_test("Create Appointment (POST /api/appointments)", success, details)
            return success
        except Exception as e:
            self.log_test("Create Appointment (POST /api/appointments)", False, str(e))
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
                user_info = result.get('user', {})
                details += f", User: {user_info.get('username')}"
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
                stats = dashboard.get('stats', {})
                details += f", Stats sections: {list(stats.keys())}"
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

    def test_admin_appointments(self):
        """Test admin appointments management"""
        if not self.admin_token:
            self.log_test("Admin Appointments (GET /api/admin/appointments)", False, "No admin token available")
            return False
        
        try:
            headers = {"Authorization": f"Bearer {self.admin_token}"}
            
            # Get appointments list
            response = requests.get(
                f"{self.api_url}/admin/appointments",
                headers=headers,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"List - Status: {response.status_code}"
            
            if success:
                appointments = response.json()
                details += f", Count: {len(appointments)}"
                
                # Test appointment status update if we have a test appointment
                if self.test_appointment_id:
                    status_response = requests.put(
                        f"{self.api_url}/admin/appointments/{self.test_appointment_id}/status?action=confirm",
                        headers=headers,
                        timeout=10
                    )
                    details += f", Status update: {status_response.status_code}"
                    
                    # Test appointment reschedule
                    new_date = (datetime.now() + timedelta(days=2)).strftime("%Y-%m-%d")
                    reschedule_response = requests.put(
                        f"{self.api_url}/admin/appointments/{self.test_appointment_id}/reschedule?new_date={new_date}&new_time=14:00",
                        headers=headers,
                        timeout=10
                    )
                    details += f", Reschedule: {reschedule_response.status_code}"
            
            self.log_test("Admin Appointments Management", success, details)
            return success
        except Exception as e:
            self.log_test("Admin Appointments Management", False, str(e))
            return False

    def test_admin_contacts(self):
        """Test admin contacts management"""
        if not self.admin_token:
            self.log_test("Admin Contacts (GET /api/admin/contacts)", False, "No admin token available")
            return False
        
        try:
            headers = {"Authorization": f"Bearer {self.admin_token}"}
            
            # Get contacts list
            response = requests.get(
                f"{self.api_url}/admin/contacts",
                headers=headers,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"List - Status: {response.status_code}"
            
            if success:
                contacts = response.json()
                details += f", Count: {len(contacts)}"
                
                # Test contact status update if we have contacts
                if contacts:
                    contact_id = contacts[0].get('id')
                    if contact_id:
                        update_data = {"status": "in_progress"}
                        update_response = requests.put(
                            f"{self.api_url}/admin/contacts/{contact_id}",
                            headers=headers,
                            json=update_data,
                            timeout=10
                        )
                        details += f", Status update: {update_response.status_code}"
            
            self.log_test("Admin Contacts Management", success, details)
            return success
        except Exception as e:
            self.log_test("Admin Contacts Management", False, str(e))
            return False

    def test_admin_news(self):
        """Test admin news management"""
        if not self.admin_token:
            self.log_test("Admin News (GET /api/admin/news)", False, "No admin token available")
            return False
        
        try:
            headers = {"Authorization": f"Bearer {self.admin_token}"}
            
            # Get admin news list
            response = requests.get(
                f"{self.api_url}/admin/news",
                headers=headers,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                news_items = response.json()
                details += f", News count: {len(news_items)}"
                
                # Verify seeded news exists
                seeded_slugs = ["amelioration-services-consulaires-2025", "sommet-economique-congo-italie-2025"]
                found_seeded = []
                for item in news_items:
                    if item.get('slug') in seeded_slugs:
                        found_seeded.append(item.get('slug'))
                
                details += f", Seeded news found: {len(found_seeded)}/{len(seeded_slugs)}"
            
            self.log_test("Admin News Management", success, details)
            return success
        except Exception as e:
            self.log_test("Admin News Management", False, str(e))
            return False

    def run_all_tests(self):
        """Run all API tests in sequence"""
        print("🚀 Starting Embassy API Testing...")
        print(f"🌐 Testing against: {self.base_url}")
        print("=" * 60)
        
        # 1. Health check
        self.test_health_check()
        
        # 2. Public endpoints
        self.test_get_services()
        self.test_get_news()
        self.test_get_news_detail()
        self.test_get_tourism_attractions()
        
        # 3. Contact submission (including spam test)
        self.test_contact_form()
        
        # 4. Appointments
        self.test_appointments()
        
        # 5. Admin authentication and endpoints
        if self.test_admin_login():
            self.test_admin_dashboard()
            self.test_admin_appointments()
            self.test_admin_contacts()
            self.test_admin_news()
        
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