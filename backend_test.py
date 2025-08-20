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

    def test_media_endpoints(self):
        """Test media endpoints - public GET /api/media with album parameter"""
        try:
            # Test GET /api/media?album=home_hero (may be empty if seed doesn't exist)
            response = requests.get(f"{self.api_url}/media?album=home_hero", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                media_files = response.json()
                details += f", Media files count: {len(media_files)}"
                details += f" (may be empty if no seed data)"
                
                # Test other album parameters
                response_general = requests.get(f"{self.api_url}/media?album=general", timeout=10)
                if response_general.status_code == 200:
                    details += f", General album: OK"
                
                # Test category parameter
                response_category = requests.get(f"{self.api_url}/media?category=embassy_activities", timeout=10)
                if response_category.status_code == 200:
                    details += f", Category filter: OK"
                
                # Test file_type parameter
                response_type = requests.get(f"{self.api_url}/media?file_type=image", timeout=10)
                if response_type.status_code == 200:
                    details += f", File type filter: OK"
            
            self.log_test("Media Endpoints (GET /api/media)", success, details)
            return success
        except Exception as e:
            self.log_test("Media Endpoints (GET /api/media)", False, str(e))
            return False

    def test_admin_media_management(self):
        """Test admin media PUT/DELETE operations (token needed)"""
        if not self.admin_token:
            self.log_test("Admin Media Management", False, "No admin token available")
            return False
        
        try:
            headers = {"Authorization": f"Bearer {self.admin_token}"}
            
            # First get existing media files
            response = requests.get(
                f"{self.api_url}/admin/media",
                headers=headers,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"List - Status: {response.status_code}"
            
            if success:
                media_files = response.json()
                details += f", Media count: {len(media_files)}"
                
                # Test PUT operation if we have media files
                if media_files:
                    media_id = media_files[0].get('id')
                    if media_id:
                        # Test updating media metadata
                        update_data = {
                            "alt_text": {
                                "fr": "Texte alternatif mis à jour",
                                "en": "Updated alt text",
                                "it": "Testo alternativo aggiornato"
                            },
                            "caption": {
                                "fr": "Légende mise à jour",
                                "en": "Updated caption",
                                "it": "Didascalia aggiornata"
                            },
                            "featured": True
                        }
                        
                        put_response = requests.put(
                            f"{self.api_url}/admin/media/{media_id}",
                            headers=headers,
                            json=update_data,
                            timeout=10
                        )
                        details += f", PUT update: {put_response.status_code}"
                        
                        # Note: We won't actually DELETE media files in testing
                        # as it would remove actual data. We'll just test the endpoint exists
                        # by checking if it returns proper error for non-existent ID
                        fake_id = str(uuid.uuid4())
                        delete_response = requests.delete(
                            f"{self.api_url}/admin/media/{fake_id}",
                            headers=headers,
                            timeout=10
                        )
                        # Should return 404 for non-existent media
                        if delete_response.status_code == 404:
                            details += f", DELETE endpoint: OK (404 for non-existent)"
                        else:
                            details += f", DELETE endpoint: {delete_response.status_code}"
                else:
                    details += ", No media files to test PUT/DELETE operations"
            
            self.log_test("Admin Media Management (PUT/DELETE)", success, details)
            return success
        except Exception as e:
            self.log_test("Admin Media Management (PUT/DELETE)", False, str(e))
            return False

    def test_embassy_service_model(self):
        """Test EmbassyService model includes appointment_duration_minutes and admin service CRUD persists it"""
        if not self.admin_token:
            self.log_test("EmbassyService Model (appointment_duration_minutes)", False, "No admin token available")
            return False
        
        try:
            headers = {"Authorization": f"Bearer {self.admin_token}"}
            
            # Get existing services to check if appointment_duration_minutes is included
            response = requests.get(
                f"{self.api_url}/admin/services",
                headers=headers,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                services = response.json()
                details += f", Services count: {len(services)}"
                
                # Check if existing services have appointment_duration_minutes field
                has_duration_field = False
                for service in services:
                    if 'appointment_duration_minutes' in service:
                        has_duration_field = True
                        duration = service.get('appointment_duration_minutes')
                        details += f", Duration field found: {duration} minutes"
                        break
                
                if not has_duration_field:
                    details += ", Duration field not found in existing services"
                
                # Test creating a new service with appointment_duration_minutes
                timestamp = datetime.now().strftime("%H%M%S")
                test_service = {
                    "id": f"test-service-{timestamp}",
                    "title": {
                        "fr": f"Service Test {timestamp}",
                        "en": f"Test Service {timestamp}",
                        "it": f"Servizio Test {timestamp}"
                    },
                    "description": {
                        "fr": "Service de test pour vérifier appointment_duration_minutes",
                        "en": "Test service to verify appointment_duration_minutes",
                        "it": "Servizio di test per verificare appointment_duration_minutes"
                    },
                    "icon": "test",
                    "requirements": {
                        "fr": ["Document test"],
                        "en": ["Test document"],
                        "it": ["Documento test"]
                    },
                    "processing_time": {
                        "fr": "1 jour",
                        "en": "1 day",
                        "it": "1 giorno"
                    },
                    "fees": {
                        "fr": {"test": "10€"},
                        "en": {"test": "€10"},
                        "it": {"test": "€10"}
                    },
                    "appointment_duration_minutes": 45,  # Test this field specifically
                    "category": "test",
                    "active": True,
                    "order": 999
                }
                
                create_response = requests.post(
                    f"{self.api_url}/admin/services",
                    headers=headers,
                    json=test_service,
                    timeout=10
                )
                
                if create_response.status_code == 200:
                    details += f", Service creation: {create_response.status_code}"
                    
                    # Verify the service was created with appointment_duration_minutes
                    verify_response = requests.get(
                        f"{self.api_url}/admin/services",
                        headers=headers,
                        timeout=10
                    )
                    
                    if verify_response.status_code == 200:
                        updated_services = verify_response.json()
                        test_service_found = None
                        for service in updated_services:
                            if service.get('id') == test_service['id']:
                                test_service_found = service
                                break
                        
                        if test_service_found and test_service_found.get('appointment_duration_minutes') == 45:
                            details += f", Duration persisted: {test_service_found.get('appointment_duration_minutes')} min"
                        else:
                            details += ", Duration field not persisted correctly"
                            success = False
                else:
                    details += f", Service creation failed: {create_response.status_code}"
                    success = False
            
            self.log_test("EmbassyService Model (appointment_duration_minutes)", success, details)
            return success
        except Exception as e:
            self.log_test("EmbassyService Model (appointment_duration_minutes)", False, str(e))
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
        
        # 3. Media endpoints (public)
        self.test_media_endpoints()
        
        # 4. Contact submission (including spam test)
        self.test_contact_form()
        
        # 5. Appointments
        self.test_appointments()
        
        # 6. Admin authentication and endpoints
        if self.test_admin_login():
            self.test_admin_dashboard()
            self.test_admin_appointments()
            self.test_admin_contacts()
            self.test_admin_news()
            
            # 7. New/Modified endpoints testing
            self.test_admin_media_management()
            self.test_embassy_service_model()
        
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