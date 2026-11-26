import logging
from locust import HttpUser, task, between

logger = logging.getLogger(__name__)

class QuickstartUser(HttpUser):
    wait_time = between(1, 3)
    
    def on_start(self):
        with self.client.post(
            "/accounts/api/v1/jwt/create/",
            # Remember to Create a User with This Credentials Before Running Loadtests...
            json={
                "email": "test.test@test.mail",
                "password": "testPassword@12",
            },
            catch_response=True,
        ) as response:
            if response.status_code != 200:
                msg = f"Login failed: {response.status_code}"
                logger.error(msg)
                response.failure(msg)
                self.stop()
                return

            try:
                access_token = response.json()["access"]
            except (ValueError, KeyError) as e:
                msg = f"Invalid token response: {e!r}"
                logger.error(msg)
                response.failure(msg)
                self.stop()
                return

            response.success()

        self.client.headers["Authorization"] = f"Bearer {access_token}"

    @task
    def get_index_page(self):
        self.client.get("/api/v1/")

    @task
    def get_posts(self):
        self.client.get("/blog/api/v1/posts/")
