# SKILL: Celery Patterns

## Overview

PostHub používá Celery pro všechny dlouhotrvající operace, zejména AI generování.

---

## Pravidla

1. **NIKDY** nevolej AI synchronně v HTTP requestu
2. **VŽDY** používej job tracking (AIJob model)
3. **VŽDY** implementuj retry s exponential backoff
4. **VŽDY** loguj status změny

---

## Task Struktura

```python
# apps/ai_gateway/tasks.py

import logging
from celery import shared_task
from apps.ai_gateway.models import AIJob
from apps.ai_gateway.services import ai_gateway
from apps.ai_gateway.exceptions import AIServiceError

logger = logging.getLogger(__name__)


@shared_task(
    bind=True,
    max_retries=3,
    default_retry_delay=60,
    autoretry_for=(AIServiceError,),
    retry_backoff=True,
    retry_backoff_max=600,
    retry_jitter=True,
)
def generate_personas_task(self, job_id: str):
    """
    Generuje persony pro firmu.
    
    Args:
        job_id: UUID AIJob záznamu
    """
    logger.info(f"Starting generate_personas_task for job {job_id}")
    
    try:
        job = AIJob.objects.select_related('company__dna').get(id=job_id)
    except AIJob.DoesNotExist:
        logger.error(f"Job {job_id} not found")
        return
    
    # Mark as processing
    job.mark_processing()
    
    try:
        # Připrav input
        company = job.company
        dna = company.dna
        
        input_data = {
            'company_name': company.name,
            'industry': company.industry,
            'mission': dna.mission,
            'values': dna.values,
            'target_audience': dna.target_audience,
            'persona_count': job.input_data.get('count', 6),
        }
        
        # Volej AI
        result = ai_gateway.generate_personas(input_data)
        
        # Ulož výsledky
        from apps.personas.services import persona_bulk_create
        personas = persona_bulk_create(
            company=company,
            personas_data=result['personas']
        )
        
        # Mark as completed
        job.mark_completed({
            'personas_created': len(personas),
            'persona_ids': [str(p.id) for p in personas],
        })
        
        logger.info(f"Job {job_id} completed, created {len(personas)} personas")
        
    except AIServiceError as e:
        logger.warning(f"AI service error in job {job_id}: {e}")
        job.mark_failed(str(e))
        raise  # Pro retry
        
    except Exception as e:
        logger.exception(f"Unexpected error in job {job_id}")
        job.mark_failed(str(e))
        # Neházej - nechceme retry na neočekávané chyby
```

---

## AIJob Model

```python
# apps/ai_gateway/models.py

class AIJobStatus(models.TextChoices):
    PENDING = 'pending', 'Pending'
    PROCESSING = 'processing', 'Processing'
    COMPLETED = 'completed', 'Completed'
    FAILED = 'failed', 'Failed'


class AIJobType(models.TextChoices):
    GENERATE_PERSONAS = 'generate_personas', 'Generate Personas'
    GENERATE_TOPICS = 'generate_topics', 'Generate Topics'
    GENERATE_BLOGPOST = 'generate_blogpost', 'Generate Blog Post'
    GENERATE_SOCIAL_POSTS = 'generate_social_posts', 'Generate Social Posts'
    GENERATE_IMAGE = 'generate_image', 'Generate Image'


class AIJob(TenantAwareModel):
    """Tracking AI generation jobs."""
    
    company = models.ForeignKey(
        'companies.Company',
        on_delete=models.CASCADE,
        related_name='ai_jobs',
    )
    
    job_type = models.CharField(
        max_length=50,
        choices=AIJobType.choices,
    )
    
    status = models.CharField(
        max_length=20,
        choices=AIJobStatus.choices,
        default=AIJobStatus.PENDING,
    )
    
    input_data = models.JSONField(default=dict)
    output_data = models.JSONField(default=dict, blank=True)
    error_message = models.TextField(blank=True)
    
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    # Retry tracking
    retry_count = models.IntegerField(default=0)
    
    def mark_processing(self):
        self.status = AIJobStatus.PROCESSING
        self.started_at = timezone.now()
        self.save(update_fields=['status', 'started_at'])
    
    def mark_completed(self, output_data: dict):
        self.status = AIJobStatus.COMPLETED
        self.output_data = output_data
        self.completed_at = timezone.now()
        self.save(update_fields=['status', 'output_data', 'completed_at'])
    
    def mark_failed(self, error: str):
        self.status = AIJobStatus.FAILED
        self.error_message = error
        self.completed_at = timezone.now()
        self.retry_count += 1
        self.save(update_fields=['status', 'error_message', 'completed_at', 'retry_count'])
```

---

## Job Service

```python
# apps/ai_gateway/services.py

def ai_job_create(
    *,
    company: Company,
    job_type: str,
    input_data: dict | None = None,
) -> AIJob:
    """
    Vytvoří AI job a spustí příslušný task.
    """
    job = AIJob.objects.create(
        organization=company.organization,
        company=company,
        job_type=job_type,
        input_data=input_data or {},
    )
    
    # Dispatch task
    task_map = {
        AIJobType.GENERATE_PERSONAS: generate_personas_task,
        AIJobType.GENERATE_TOPICS: generate_topics_task,
        AIJobType.GENERATE_BLOGPOST: generate_blogpost_task,
        AIJobType.GENERATE_SOCIAL_POSTS: generate_social_posts_task,
        AIJobType.GENERATE_IMAGE: generate_image_task,
    }
    
    task = task_map.get(job_type)
    if task:
        task.delay(str(job.id))
    
    return job
```

---

## API Endpoint

```python
# apps/ai_gateway/apis.py

class GeneratePersonasView(APIView):
    permission_classes = [IsAuthenticated, IsSupervisor]
    
    def post(self, request, company_id):
        """POST /api/v1/companies/{id}/generate-personas/"""
        company = company_get(
            organization=request.user.organization,
            company_id=company_id,
        )
        if not company:
            return Response(
                {'status': 'error', 'code': 'NOT_FOUND'},
                status=404
            )
        
        # Vytvoř job (task se spustí automaticky)
        job = ai_job_create(
            company=company,
            job_type=AIJobType.GENERATE_PERSONAS,
            input_data={
                'count': request.data.get('count', 6),
            }
        )
        
        return Response({
            'status': 'success',
            'data': {
                'jobId': str(job.id),
                'status': job.status,
            }
        }, status=202)


class JobStatusView(APIView):
    """GET /api/v1/jobs/{id}/"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request, job_id):
        job = AIJob.objects.filter(
            organization=request.user.organization,
            id=job_id,
        ).first()
        
        if not job:
            return Response(
                {'status': 'error', 'code': 'NOT_FOUND'},
                status=404
            )
        
        return Response({
            'status': 'success',
            'data': {
                'id': str(job.id),
                'type': job.job_type,
                'status': job.status,
                'progress': job.output_data.get('progress', 0),
                'result': job.output_data if job.status == 'completed' else None,
                'error': job.error_message if job.status == 'failed' else None,
            }
        })
```

---

## Queue Configuration

```python
# config/celery.py

from celery import Celery

app = Celery('posthub')
app.config_from_object('django.conf:settings', namespace='CELERY')

# Queue routing
app.conf.task_routes = {
    'apps.ai_gateway.tasks.generate_*': {'queue': 'ai_jobs'},
    'apps.billing.tasks.*': {'queue': 'billing'},
    'apps.notifications.tasks.*': {'queue': 'notifications'},
}

# Priority queues
app.conf.task_queues = {
    'default': {'exchange': 'default', 'routing_key': 'default'},
    'ai_jobs': {'exchange': 'ai_jobs', 'routing_key': 'ai_jobs'},
    'ai_priority': {'exchange': 'ai_priority', 'routing_key': 'ai_priority'},
    'billing': {'exchange': 'billing', 'routing_key': 'billing'},
    'notifications': {'exchange': 'notifications', 'routing_key': 'notifications'},
}
```

---

## Frontend Polling

```typescript
// Angular service
async pollJobStatus(jobId: string): Promise<JobResult> {
  const maxAttempts = 60;  // 5 minut při 5s interval
  const interval = 5000;
  
  for (let i = 0; i < maxAttempts; i++) {
    const response = await this.http.get<ApiResponse<JobStatus>>(
      `/api/v1/jobs/${jobId}/`
    ).toPromise();
    
    if (response.data.status === 'completed') {
      return response.data.result;
    }
    
    if (response.data.status === 'failed') {
      throw new Error(response.data.error);
    }
    
    await this.sleep(interval);
  }
  
  throw new Error('Job timeout');
}
```

---

## ❌ Anti-patterns

```python
# ❌ Sync AI v HTTP requestu
def generate_view(request):
    result = ai_gateway.generate(...)  # BLOCKS HTTP!
    return Response(result)

# ❌ Bez job tracking
@shared_task
def generate_task(data):
    result = ai_gateway.generate(data)
    return result  # Kam se uloží? Jak zjistí status?

# ❌ Bez retry
@shared_task
def generate_task(job_id):
    result = ai_gateway.generate(...)  # Spadne = ztraceno

# ❌ Retry na všechny exceptions
@shared_task(autoretry_for=(Exception,))  # Retry i na bug
def generate_task(job_id):
    ...
```
