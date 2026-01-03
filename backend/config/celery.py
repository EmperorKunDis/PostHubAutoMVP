"""
Celery configuration for PostHub.

Queue configuration:
- quick: Fast tasks (emails, webhooks, notifications) - 30s timeout
- default: General processing - 120s timeout
- ai_jobs: AI generation tasks - 300s timeout
- ai_priority: Priority AI tasks (paid tiers) - 300s timeout
- scheduled: Beat periodic tasks - 120s timeout
"""

import os

from celery import Celery
from kombu import Exchange, Queue

# Set the default Django settings module for the 'celery' program.
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.development")

app = Celery("posthub")

# Using a string here means the worker doesn't have to serialize
# the configuration object to child processes.
app.config_from_object("django.conf:settings", namespace="CELERY")

# Define exchanges
default_exchange = Exchange("default", type="direct")
ai_exchange = Exchange("ai", type="direct")

# Define queues with priorities
app.conf.task_queues = (
    Queue("quick", default_exchange, routing_key="quick", queue_arguments={"x-max-priority": 10}),
    Queue("default", default_exchange, routing_key="default", queue_arguments={"x-max-priority": 5}),
    Queue("scheduled", default_exchange, routing_key="scheduled", queue_arguments={"x-max-priority": 5}),
    Queue("ai_jobs", ai_exchange, routing_key="ai_jobs", queue_arguments={"x-max-priority": 3}),
    Queue("ai_priority", ai_exchange, routing_key="ai_priority", queue_arguments={"x-max-priority": 8}),
)

# Default queue and routing key
app.conf.task_default_queue = "default"
app.conf.task_default_exchange = "default"
app.conf.task_default_routing_key = "default"

# Task routing
app.conf.task_routes = {
    # Quick tasks
    "apps.core.tasks.send_email_task": {"queue": "quick"},
    "apps.core.tasks.send_webhook_task": {"queue": "quick"},
    # AI tasks
    "apps.ai_gateway.tasks.*": {"queue": "ai_jobs"},
    "apps.personas.tasks.*": {"queue": "ai_jobs"},
    "apps.content.tasks.*": {"queue": "ai_jobs"},
}

# Task time limits
app.conf.task_time_limit = 300  # Hard limit (5 min)
app.conf.task_soft_time_limit = 240  # Soft limit (4 min)

# Task acknowledgment
app.conf.task_acks_late = True
app.conf.task_reject_on_worker_lost = True

# Result backend settings
app.conf.result_expires = 3600  # 1 hour

# Load task modules from all registered Django apps.
app.autodiscover_tasks()


@app.task(bind=True, ignore_result=True)
def debug_task(self):
    """Debug task for testing Celery configuration."""
    print(f"Request: {self.request!r}")
