from celery import Celery

from app.core.config import settings


celery_app = Celery(
    "shulobh",
    broker=settings.redis_url,
    backend=settings.redis_url,
)
