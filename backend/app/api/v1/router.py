from fastapi import APIRouter
from .endpoints import auth, users, resumes, vacancies, matches, messages

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(resumes.router)
api_router.include_router(vacancies.router)
api_router.include_router(matches.router)
api_router.include_router(messages.router)
