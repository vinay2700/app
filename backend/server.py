from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException, Depends, Form
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import google.generativeai as genai
from supabase import create_client, Client
import PyPDF2
import io
import base64
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Configure Gemini
genai.configure(api_key=os.environ['GEMINI_API_KEY'])
model = genai.GenerativeModel('gemini-2.0-flash-exp')

# Configure Supabase
supabase: Client = create_client(
    os.environ['SUPABASE_URL'],
    os.environ['SUPABASE_KEY']
)

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ==================== Models ====================
class User(BaseModel):
    id: Optional[str] = None
    email: str
    role: str  # candidate, employer, admin
    credits: int = 3
    credits_reset_date: Optional[str] = None
    created_at: Optional[str] = None

class UserCreate(BaseModel):
    email: str
    password: str
    role: str

class UserLogin(BaseModel):
    email: str
    password: str

class Job(BaseModel):
    id: Optional[str] = None
    employer_id: str
    title: str
    location: str
    description: str
    requirements: str
    salary_range: Optional[str] = None
    experience_required: str
    created_at: Optional[str] = None

class JobCreate(BaseModel):
    title: str
    location: str
    description: str
    requirements: str
    salary_range: Optional[str] = None
    experience_required: str

class ATSAnalysisRequest(BaseModel):
    resume_text: str
    job_description: str

class CoverLetterRequest(BaseModel):
    resume_text: str
    job_description: str
    letter_type: str  # cover_letter, cold_email, both

class SalaryGuideRequest(BaseModel):
    role: str
    location: str
    experience: str
    skills: List[str]

class JDGeneratorRequest(BaseModel):
    job_title: str
    company_name: str
    location: str
    experience_level: str
    key_skills: List[str]

class ResumeScreeningRequest(BaseModel):
    job_description: str
    resumes: List[str]  # List of resume texts

# ==================== Helper Functions ====================
def extract_text_from_pdf(file_content: bytes) -> str:
    """Extract text from PDF file"""
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_content))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text()
        return text
    except Exception as e:
        logger.error(f"Error extracting PDF text: {str(e)}")
        raise HTTPException(status_code=400, detail="Failed to extract text from PDF")

async def check_and_reset_credits(user_id: str) -> Dict[str, Any]:
    """Check if credits need to be reset and return user credits"""
    try:
        response = supabase.table('users').select('*').eq('id', user_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="User not found")
        
        user = response.data[0]
        now = datetime.now(timezone.utc)
        
        # Reset credits if it's a new day
        if user.get('credits_reset_date'):
            reset_date = datetime.fromisoformat(user['credits_reset_date'].replace('Z', '+00:00'))
            if now.date() > reset_date.date():
                # Reset to 3 credits
                supabase.table('users').update({
                    'credits': 3,
                    'credits_reset_date': now.isoformat()
                }).eq('id', user_id).execute()
                return {'credits': 3, 'credits_reset_date': now.isoformat()}
        
        return {'credits': user['credits'], 'credits_reset_date': user.get('credits_reset_date')}
    except Exception as e:
        logger.error(f"Error checking credits: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to check credits")

async def deduct_credit(user_id: str, feature: str) -> bool:
    """Deduct one credit from user and log usage"""
    try:
        credit_info = await check_and_reset_credits(user_id)
        
        if credit_info['credits'] <= 0:
            return False
        
        # Deduct credit
        new_credits = credit_info['credits'] - 1
        supabase.table('users').update({'credits': new_credits}).eq('id', user_id).execute()
        
        # Log credit usage
        supabase.table('credit_usage').insert({
            'id': str(uuid.uuid4()),
            'user_id': user_id,
            'feature': feature,
            'credits_used': 1,
            'timestamp': datetime.now(timezone.utc).isoformat()
        }).execute()
        
        return True
    except Exception as e:
        logger.error(f"Error deducting credit: {str(e)}")
        return False

# ==================== Routes ====================

@api_router.get("/")
async def root():
    return {"message": "FreshLaunch.ai API - AI-Powered Fresher Job Launchpad"}

# ==================== Auth Routes ====================

@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    """Register a new user"""
    try:
        # Check if user exists
        existing = supabase.table('users').select('*').eq('email', user_data.email).execute()
        if existing.data:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Create user (in production, hash the password!)
        user_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc).isoformat()
        
        user = {
            'id': user_id,
            'email': user_data.email,
            'password': user_data.password,  # TODO: Hash this in production
            'role': user_data.role,
            'credits': 3 if user_data.role == 'candidate' else 0,
            'credits_reset_date': now,
            'created_at': now
        }
        
        result = supabase.table('users').insert(user).execute()
        
        return {
            'id': user_id,
            'email': user_data.email,
            'role': user_data.role,
            'credits': user['credits']
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Registration error: {str(e)}")
        raise HTTPException(status_code=500, detail="Registration failed")

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    """Login user"""
    try:
        response = supabase.table('users').select('*').eq('email', credentials.email).eq('password', credentials.password).execute()
        
        if not response.data:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        user = response.data[0]
        
        # Check and reset credits if needed
        credit_info = await check_and_reset_credits(user['id'])
        
        return {
            'id': user['id'],
            'email': user['email'],
            'role': user['role'],
            'credits': credit_info['credits']
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error: {str(e)}")
        raise HTTPException(status_code=500, detail="Login failed")

@api_router.get("/auth/credits/{user_id}")
async def get_credits(user_id: str):
    """Get user's current credits"""
    try:
        credit_info = await check_and_reset_credits(user_id)
        return credit_info
    except Exception as e:
        logger.error(f"Error getting credits: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to get credits")

# ==================== Candidate AI Tools ====================

@api_router.post("/candidate/ats-analyzer")
async def ats_analyzer(file: UploadFile = File(...), job_description: str = Form(...), user_id: str = Form(...)):
    """ATS Analyzer with AI-powered insights"""
    try:
        # Check credits
        can_proceed = await deduct_credit(user_id, 'ats_analyzer')
        if not can_proceed:
            raise HTTPException(status_code=403, detail="Insufficient credits. Upgrade to Pro for more credits!")
        
        # Extract resume text
        file_content = await file.read()
        resume_text = extract_text_from_pdf(file_content)
        
        # Analyze with Gemini
        prompt = f"""As an expert ATS (Applicant Tracking System) analyzer, provide a comprehensive analysis of this resume against the job description.

Resume:
{resume_text}

Job Description:
{job_description}

Provide analysis in JSON format with:
1. match_score (0-100)
2. keyword_analysis: {{matched: [], missing: []}}
3. skills_analysis: {{matched: [], missing: []}}
4. experience_match: {{score: 0-100, feedback: ""}}
5. education_match: {{score: 0-100, feedback: ""}}
6. suggestions: [list of improvement suggestions]
7. strengths: [list of strengths]
8. weaknesses: [list of weaknesses]
9. category: "Strong Match" | "Good Match" | "Fair Match" | "Weak Match"

Return ONLY valid JSON."""
        
        response = model.generate_content(prompt)
        analysis = json.loads(response.text.strip().replace('```json', '').replace('```', ''))
        
        return {
            'success': True,
            'analysis': analysis,
            'resume_text': resume_text
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"ATS Analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@api_router.post("/candidate/regenerate-resume")
async def regenerate_resume(resume_text: str = Form(...), job_description: str = Form(...), user_id: str = Form(...)):
    """Regenerate resume optimized for specific JD"""
    try:
        # Check credits
        can_proceed = await deduct_credit(user_id, 'resume_regenerate')
        if not can_proceed:
            raise HTTPException(status_code=403, detail="Insufficient credits. Upgrade to Pro for more credits!")
        
        prompt = f"""As an expert resume writer, rewrite this resume to be optimized for the following job description. Maintain all true information but reorganize, rephrase, and emphasize relevant skills and experiences.

Original Resume:
{resume_text}

Job Description:
{job_description}

Generate an ATS-optimized resume in a professional format. Include all sections: Summary, Skills, Experience, Education, etc."""
        
        response = model.generate_content(prompt)
        optimized_resume = response.text
        
        return {
            'success': True,
            'optimized_resume': optimized_resume
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Resume regeneration error: {str(e)}")
        raise HTTPException(status_code=500, detail="Resume regeneration failed")

@api_router.post("/candidate/generate-letters")
async def generate_letters(request: CoverLetterRequest, user_id: str = Form(...)):
    """Generate cover letter and/or cold email"""
    try:
        # Check credits
        can_proceed = await deduct_credit(user_id, 'cover_letter')
        if not can_proceed:
            raise HTTPException(status_code=403, detail="Insufficient credits. Upgrade to Pro for more credits!")
        
        results = {}
        
        if request.letter_type in ['cover_letter', 'both']:
            cover_prompt = f"""Write a professional, compelling cover letter based on:

Resume:
{request.resume_text}

Job Description:
{request.job_description}

Make it personalized, highlight relevant achievements, and show enthusiasm for the role."""
            
            cover_response = model.generate_content(cover_prompt)
            results['cover_letter'] = cover_response.text
        
        if request.letter_type in ['cold_email', 'both']:
            email_prompt = f"""Write a concise, professional cold email (200-250 words) to a hiring manager based on:

Resume:
{request.resume_text}

Job Description:
{request.job_description}

Make it engaging, highlight key qualifications, and include a clear call-to-action."""
            
            email_response = model.generate_content(email_prompt)
            results['cold_email'] = email_response.text
        
        return {
            'success': True,
            'letters': results
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Letter generation error: {str(e)}")
        raise HTTPException(status_code=500, detail="Letter generation failed")

@api_router.post("/candidate/salary-guide")
async def salary_guide(request: SalaryGuideRequest, user_id: str):
    """AI-powered salary guide with market analysis"""
    try:
        # Check credits
        can_proceed = await deduct_credit(user_id, 'salary_guide')
        if not can_proceed:
            raise HTTPException(status_code=403, detail="Insufficient credits. Upgrade to Pro for more credits!")
        
        prompt = f"""As a salary market analyst, provide a comprehensive salary report for:

Role: {request.role}
Location: {request.location}
Experience: {request.experience}
Skills: {', '.join(request.skills)}

Provide analysis in JSON format:
{{
  "salary_range": {{"min": 0, "max": 0, "average": 0, "currency": "USD"}},
  "market_trend": "Growing" | "Stable" | "Declining",
  "demand_level": "High" | "Medium" | "Low",
  "top_paying_companies": [],
  "skill_impact": [{{"skill": "", "impact": "High" | "Medium" | "Low"}}],
  "location_comparison": [{{"location": "", "avg_salary": 0}}],
  "career_growth": "",
  "recommendations": []
}}

Return ONLY valid JSON."""
        
        response = model.generate_content(prompt)
        salary_data = json.loads(response.text.strip().replace('```json', '').replace('```', ''))
        
        return {
            'success': True,
            'salary_data': salary_data
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Salary guide error: {str(e)}")
        raise HTTPException(status_code=500, detail="Salary analysis failed")

# ==================== Employer Routes ====================

@api_router.post("/employer/jobs")
async def create_job(job: JobCreate, employer_id: str):
    """Create a new job posting"""
    try:
        job_id = str(uuid.uuid4())
        job_data = {
            'id': job_id,
            'employer_id': employer_id,
            'title': job.title,
            'location': job.location,
            'description': job.description,
            'requirements': job.requirements,
            'salary_range': job.salary_range,
            'experience_required': job.experience_required,
            'created_at': datetime.now(timezone.utc).isoformat()
        }
        
        result = supabase.table('jobs').insert(job_data).execute()
        
        return {
            'success': True,
            'job_id': job_id,
            'message': 'Job posted successfully'
        }
    except Exception as e:
        logger.error(f"Job creation error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create job")

@api_router.get("/employer/jobs/{employer_id}")
async def get_employer_jobs(employer_id: str):
    """Get all jobs for an employer"""
    try:
        response = supabase.table('jobs').select('*').eq('employer_id', employer_id).execute()
        return {'success': True, 'jobs': response.data}
    except Exception as e:
        logger.error(f"Error fetching jobs: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch jobs")

@api_router.get("/jobs")
async def get_all_jobs(search: Optional[str] = None, location: Optional[str] = None):
    """Get all jobs with optional search and location filter"""
    try:
        query = supabase.table('jobs').select('*')
        
        if search:
            # Note: Supabase filtering - adjust based on your schema
            pass
        
        response = query.execute()
        return {'success': True, 'jobs': response.data}
    except Exception as e:
        logger.error(f"Error fetching jobs: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch jobs")

@api_router.post("/employer/jd-generator")
async def jd_generator(request: JDGeneratorRequest):
    """AI-powered Job Description Generator"""
    try:
        prompt = f"""As an expert HR professional, create a comprehensive job description for:

Job Title: {request.job_title}
Company: {request.company_name}
Location: {request.location}
Experience Level: {request.experience_level}
Key Skills: {', '.join(request.key_skills)}

Include:
1. Job Summary
2. Key Responsibilities
3. Required Qualifications
4. Preferred Qualifications
5. Skills Required
6. What We Offer

Make it professional, engaging, and attractive to fresh talent."""
        
        response = model.generate_content(prompt)
        
        return {
            'success': True,
            'job_description': response.text
        }
    except Exception as e:
        logger.error(f"JD generation error: {str(e)}")
        raise HTTPException(status_code=500, detail="JD generation failed")

@api_router.post("/employer/resume-screening")
async def resume_screening(request: ResumeScreeningRequest):
    """AI-powered resume screening"""
    try:
        prompt = f"""As an expert recruiter, screen these resumes against the job description and rank them.

Job Description:
{request.job_description}

Analyze each resume and return a JSON array with:
[
  {{
    "resume_index": 0,
    "match_score": 0-100,
    "category": "Strong Match" | "Good Match" | "Fair Match" | "Weak Match",
    "key_strengths": [],
    "concerns": [],
    "recommendation": "Interview" | "Maybe" | "Reject"
  }}
]

Return ONLY valid JSON array.

Resumes:
{json.dumps(request.resumes[:5])}"""  # Limit to 5 resumes for demo
        
        response = model.generate_content(prompt)
        screening_results = json.loads(response.text.strip().replace('```json', '').replace('```', ''))
        
        return {
            'success': True,
            'screening_results': screening_results
        }
    except Exception as e:
        logger.error(f"Resume screening error: {str(e)}")
        raise HTTPException(status_code=500, detail="Resume screening failed")

# ==================== Placeholder Routes for Apollo.io ====================

@api_router.post("/employer/find-linkedin")
async def find_linkedin(name: str, company: Optional[str] = None):
    """Placeholder for LinkedIn finder (Apollo.io integration)"""
    return {
        'success': False,
        'message': 'Apollo.io integration coming soon. Contact sales for custom pricing.',
        'contact_sales': True
    }

@api_router.post("/employer/find-whatsapp")
async def find_whatsapp(name: str, company: Optional[str] = None):
    """Placeholder for WhatsApp finder (Apollo.io integration)"""
    return {
        'success': False,
        'message': 'Apollo.io integration coming soon. Contact sales for custom pricing.',
        'contact_sales': True
    }

# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)