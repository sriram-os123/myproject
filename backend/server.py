from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
import tweepy

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Auth configuration
SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class SearchQuery(BaseModel):
    location: str
    platforms: List[str] = ["youtube", "twitter"]
    max_results: int = 20

class MediaItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    platform: str
    title: str
    description: str
    thumbnail_url: str
    media_url: str
    author: str
    author_avatar: Optional[str] = None
    published_at: str
    view_count: Optional[int] = None
    like_count: Optional[int] = None

class SearchResult(BaseModel):
    location: str
    items: List[MediaItem]
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SearchHistory(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    location: str
    platforms: List[str]
    result_count: int
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Auth helpers
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    if user is None:
        raise credentials_exception
    
    if isinstance(user.get('created_at'), str):
        user['created_at'] = datetime.fromisoformat(user['created_at'])
    
    return User(**user)

# Social Media Services
def get_youtube_videos(location: str, max_results: int = 10, api_key: Optional[str] = None):
    """Search YouTube videos by location"""
    if not api_key:
        return []
    
    try:
        youtube = build('youtube', 'v3', developerKey=api_key, cache_discovery=False)
        
        request = youtube.search().list(
            part="snippet",
            q=location + " travel vlog tourism",
            type="video",
            maxResults=max_results,
            order="viewCount"
        )
        response = request.execute()
        
        videos = []
        for item in response.get('items', []):
            video_id = item['id']['videoId']
            snippet = item['snippet']
            
            videos.append(MediaItem(
                id=video_id,
                platform="youtube",
                title=snippet['title'],
                description=snippet['description'],
                thumbnail_url=snippet['thumbnails']['high']['url'],
                media_url=f"https://www.youtube.com/watch?v={video_id}",
                author=snippet['channelTitle'],
                published_at=snippet['publishedAt']
            ))
        
        return videos
    except HttpError as e:
        logging.error(f"YouTube API error: {e}")
        return []
    except Exception as e:
        logging.error(f"YouTube service error: {e}")
        return []

def get_twitter_posts(location: str, max_results: int = 10, bearer_token: Optional[str] = None):
    """Search Twitter posts by location"""
    if not bearer_token:
        return []
    
    try:
        client = tweepy.Client(bearer_token=bearer_token)
        
        query = f"{location} (travel OR tourism OR visit) -is:retweet has:media"
        tweets = client.search_recent_tweets(
            query=query,
            max_results=max_results,
            tweet_fields=['created_at', 'public_metrics', 'author_id'],
            expansions=['author_id', 'attachments.media_keys'],
            media_fields=['url', 'preview_image_url'],
            user_fields=['name', 'username', 'profile_image_url']
        )
        
        if not tweets.data:
            return []
        
        users = {user.id: user for user in tweets.includes.get('users', [])}
        media_dict = {media.media_key: media for media in tweets.includes.get('media', [])} if tweets.includes else {}
        
        posts = []
        for tweet in tweets.data:
            author = users.get(tweet.author_id)
            media_keys = tweet.data.get('attachments', {}).get('media_keys', [])
            media_url = ""
            thumbnail_url = ""
            
            if media_keys and media_dict:
                media = media_dict.get(media_keys[0])
                if media:
                    thumbnail_url = getattr(media, 'preview_image_url', '') or getattr(media, 'url', '')
                    media_url = getattr(media, 'url', '')
            
            posts.append(MediaItem(
                id=tweet.id,
                platform="twitter",
                title=tweet.text[:100],
                description=tweet.text,
                thumbnail_url=thumbnail_url or (author.profile_image_url if author else ""),
                media_url=f"https://twitter.com/i/web/status/{tweet.id}",
                author=author.name if author else "Unknown",
                author_avatar=author.profile_image_url if author else None,
                published_at=tweet.created_at.isoformat() if tweet.created_at else datetime.now(timezone.utc).isoformat(),
                like_count=tweet.public_metrics.get('like_count', 0) if tweet.public_metrics else 0
            ))
        
        return posts
    except Exception as e:
        logging.error(f"Twitter service error: {e}")
        return []

# Auth endpoints
@api_router.post("/auth/register", response_model=Token)
async def register(user: UserCreate):
    existing_user = await db.users.find_one({"email": user.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_obj = User(
        email=user.email,
        name=user.name
    )
    
    user_dict = user_obj.model_dump()
    user_dict['password'] = get_password_hash(user.password)
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    
    await db.users.insert_one(user_dict)
    
    access_token = create_access_token(data={"sub": user_obj.id})
    return Token(access_token=access_token, token_type="bearer", user=user_obj)

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if not verify_password(credentials.password, user['password']):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if isinstance(user.get('created_at'), str):
        user['created_at'] = datetime.fromisoformat(user['created_at'])
    
    user_obj = User(**{k: v for k, v in user.items() if k != 'password'})
    access_token = create_access_token(data={"sub": user_obj.id})
    
    return Token(access_token=access_token, token_type="bearer", user=user_obj)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# Search endpoints
@api_router.post("/search", response_model=SearchResult)
async def search_location(
    query: SearchQuery,
    current_user: Optional[User] = Depends(get_current_user)
):
    all_items = []
    
    # Get API keys from environment
    youtube_api_key = os.environ.get("YOUTUBE_API_KEY")
    twitter_bearer_token = os.environ.get("TWITTER_BEARER_TOKEN")
    
    if "youtube" in query.platforms and youtube_api_key:
        youtube_items = get_youtube_videos(query.location, query.max_results // 2, youtube_api_key)
        all_items.extend(youtube_items)
    
    if "twitter" in query.platforms and twitter_bearer_token:
        twitter_items = get_twitter_posts(query.location, query.max_results // 2, twitter_bearer_token)
        all_items.extend(twitter_items)
    
    if current_user:
        history = SearchHistory(
            user_id=current_user.id,
            location=query.location,
            platforms=query.platforms,
            result_count=len(all_items)
        )
        history_dict = history.model_dump()
        history_dict['timestamp'] = history_dict['timestamp'].isoformat()
        await db.search_history.insert_one(history_dict)
    
    return SearchResult(location=query.location, items=all_items)

@api_router.get("/search/history", response_model=List[SearchHistory])
async def get_search_history(current_user: User = Depends(get_current_user)):
    history = await db.search_history.find(
        {"user_id": current_user.id},
        {"_id": 0}
    ).sort("timestamp", -1).limit(50).to_list(50)
    
    for item in history:
        if isinstance(item.get('timestamp'), str):
            item['timestamp'] = datetime.fromisoformat(item['timestamp'])
    
    return history

@api_router.get("/")
async def root():
    return {"message": "Locator API - Smart Media Aggregation for Travel"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
