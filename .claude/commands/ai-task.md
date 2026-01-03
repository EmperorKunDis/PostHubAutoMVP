# AI Task Command

Vytvoří Celery task pro AI generování.

## Použití
```
/project:ai-task <task_name>
```

## Příklady
```bash
/project:ai-task generate_personas
/project:ai-task generate_blogpost
/project:ai-task generate_image
```

## Co vytvoří

### apps/ai_gateway/tasks.py
```python
@shared_task(
    bind=True,
    max_retries=3,
    default_retry_delay=60,
    autoretry_for=(AIServiceError,),
    retry_backoff=True,
)
def generate_personas_task(self, job_id: str):
    """
    Generuje persony pro firmu.
    
    Args:
        job_id: ID AIJob záznamu
    """
    job = AIJob.objects.get(id=job_id)
    job.mark_processing()
    
    try:
        # Získej data
        company = job.company
        dna = company.dna
        
        # Volej AI
        result = ai_gateway.generate_personas(
            company_dna={
                'name': company.name,
                'industry': company.industry,
                'mission': dna.mission,
                'values': dna.values,
                'target_audience': dna.target_audience,
            }
        )
        
        # Ulož výsledky
        for persona_data in result['personas']:
            Persona.objects.create(
                company=company,
                **persona_data
            )
        
        job.mark_completed(result)
        
    except AIServiceError as e:
        job.mark_failed(str(e))
        raise  # Pro retry
    except Exception as e:
        job.mark_failed(str(e))
        logger.exception(f"Unexpected error in job {job_id}")
```

### apps/ai_gateway/services.py
```python
def generation_job_create(
    *,
    company: Company,
    job_type: str,
    input_data: dict,
) -> AIJob:
    """Vytvoří job a spustí task."""
    job = AIJob.objects.create(
        organization=company.organization,
        company=company,
        job_type=job_type,
        status='pending',
        input_data=input_data,
    )
    
    # Dispatch task
    task_map = {
        'generate_personas': generate_personas_task,
        'generate_topics': generate_topics_task,
        'generate_blogpost': generate_blogpost_task,
    }
    
    task = task_map.get(job_type)
    if task:
        task.delay(str(job.id))
    
    return job
```

## Pravidla

1. **NIKDY** nevolej AI synchronně v HTTP requestu
2. **VŽDY** používej Celery task
3. **VŽDY** loguj job status
4. **VŽDY** implementuj retry s exponential backoff
5. **VŽDY** validuj input před odesláním do AI
