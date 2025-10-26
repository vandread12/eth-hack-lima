from fastapi import FastAPI, APIRouter, HTTPException, Response, Request
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import pandas as pd
import requests

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============ MODELS ============
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    picture: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Session(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Property(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    address: str
    property_type: str = "residential"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TaxRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id_valor: int
    id_deudor: int
    tipo_valor: str
    numero_valor: str
    periodo_afectado: str
    monto_aplicando_grad: str
    estado_cobranza: str
    numero_expediente_coactivo: Optional[str] = None
    total_deuda_coactiva: str
    estado_actual_coactiva: str

class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    message: str
    type: str = "info"  # info, warning, amnesty, alert
    read: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ============ AUTH ENDPOINTS ============
@api_router.post("/auth/session")
async def create_session(request: Request):
    """Process session_id and create authenticated session"""
    session_id = request.headers.get('X-Session-ID')
    
    if not session_id:
        raise HTTPException(status_code=400, detail="Session ID required")
    
    try:
        # Get user data from Emergent auth service
        response = requests.post(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        
        if response.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session")
        
        user_data = response.json()
        
        # Check if user exists
        existing_user = await db.users.find_one({"email": user_data["email"]}, {"_id": 0})
        
        if not existing_user:
            # Create new user
            user = User(
                email=user_data["email"],
                name=user_data["name"],
                picture=user_data.get("picture")
            )
            user_doc = user.model_dump()
            user_doc['created_at'] = user_doc['created_at'].isoformat()
            await db.users.insert_one(user_doc)
            user_id = user.id
        else:
            user_id = existing_user["id"]
        
        # Create session with 7 days expiry
        session = Session(
            user_id=user_id,
            session_token=user_data["session_token"],
            expires_at=datetime.now(timezone.utc) + timedelta(days=7)
        )
        session_doc = session.model_dump()
        session_doc['created_at'] = session_doc['created_at'].isoformat()
        session_doc['expires_at'] = session_doc['expires_at'].isoformat()
        await db.sessions.insert_one(session_doc)
        
        # Return response with cookie
        response = JSONResponse({
            "success": True,
            "user": {
                "id": user_id,
                "email": user_data["email"],
                "name": user_data["name"],
                "picture": user_data.get("picture")
            }
        })
        
        response.set_cookie(
            key="session_token",
            value=user_data["session_token"],
            httponly=True,
            secure=True,
            samesite="none",
            max_age=7 * 24 * 60 * 60,
            path="/"
        )
        
        return response
        
    except Exception as e:
        logger.error(f"Session creation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/auth/me")
async def get_current_user(request: Request):
    """Get current authenticated user"""
    session_token = request.cookies.get("session_token") or request.headers.get("Authorization", "").replace("Bearer ", "")
    
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Find session
    session = await db.sessions.find_one({"session_token": session_token}, {"_id": 0})
    
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    # Check expiry
    expires_at = datetime.fromisoformat(session["expires_at"])
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    # Get user
    user = await db.users.find_one({"id": session["user_id"]}, {"_id": 0})
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return user

@api_router.post("/auth/logout")
async def logout(request: Request):
    """Logout user and clear session"""
    session_token = request.cookies.get("session_token") or request.headers.get("Authorization", "").replace("Bearer ", "")
    
    if session_token:
        await db.sessions.delete_one({"session_token": session_token})
    
    response = JSONResponse({"success": True})
    response.delete_cookie(key="session_token", path="/")
    return response

# ============ TAX DATA ENDPOINTS ============
@api_router.get("/taxes/load-csv")
async def load_csv_data():
    """Load CSV data into MongoDB (Mock Azure Data Lake)"""
    try:
        csv_path = ROOT_DIR / "base.csv"
        df = pd.read_csv(csv_path)
        
        # Clear existing records
        await db.tax_records.delete_many({})
        
        # Convert to dict and insert
        records = df.to_dict('records')
        if records:
            await db.tax_records.insert_many(records)
        
        return {"success": True, "records_loaded": len(records)}
    except Exception as e:
        logger.error(f"CSV load error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/taxes/records/{deudor_id}")
async def get_tax_records(deudor_id: int, request: Request):
    """Get tax records for a specific debtor"""
    # Verify authentication
    await get_current_user(request)
    
    records = await db.tax_records.find({"ID_DEUDOR": deudor_id}, {"_id": 0}).to_list(1000)
    return records

@api_router.get("/taxes/summary/{deudor_id}")
async def get_tax_summary(deudor_id: int, request: Request):
    """Get tax summary for a debtor"""
    await get_current_user(request)
    
    records = await db.tax_records.find({"ID_DEUDOR": deudor_id}, {"_id": 0}).to_list(1000)
    
    if not records:
        return {
            "total_debt": 0,
            "pending": 0,
            "in_collection": 0,
            "fractionated": 0,
            "records_count": 0
        }
    
    total_debt = 0
    pending = 0
    in_collection = 0
    fractionated = 0
    
    for record in records:
        try:
            amount = float(str(record.get("TOTAL_DEUDA_COACTIVA", "0")).replace(",", ""))
            total_debt += amount
            
            estado = record.get("ESTADO_COBRANZA", "")
            if "PENDIENTE" in estado:
                pending += 1
            elif "COACTIVA" in estado:
                in_collection += 1
            elif "FRACCIONADO" in estado:
                fractionated += 1
        except:
            pass
    
    return {
        "total_debt": round(total_debt, 2),
        "pending": pending,
        "in_collection": in_collection,
        "fractionated": fractionated,
        "records_count": len(records)
    }

# ============ NOTIFICATIONS ENDPOINTS ============
@api_router.get("/notifications")
async def get_notifications(request: Request):
    """Get user notifications"""
    user = await get_current_user(request)
    
    notifications = await db.notifications.find(
        {"user_id": user["id"]},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    return notifications

@api_router.post("/notifications")
async def create_notification(notification_data: dict, request: Request):
    """Create new notification"""
    user = await get_current_user(request)
    
    notification = Notification(
        user_id=user["id"],
        title=notification_data["title"],
        message=notification_data["message"],
        type=notification_data.get("type", "info")
    )
    
    notif_doc = notification.model_dump()
    notif_doc['created_at'] = notif_doc['created_at'].isoformat()
    await db.notifications.insert_one(notif_doc)
    
    return notification

@api_router.patch("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, request: Request):
    """Mark notification as read"""
    user = await get_current_user(request)
    
    result = await db.notifications.update_one(
        {"id": notification_id, "user_id": user["id"]},
        {"$set": {"read": True}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    return {"success": True}

# ============ BLOCKCHAIN MOCK ENDPOINTS ============
@api_router.post("/blockchain/store")
async def store_to_blockchain(data: dict, request: Request):
    """Mock: Store data to blockchain (Scroll)"""
    await get_current_user(request)
    
    # Mock blockchain storage
    # In production, this would interact with Scroll smart contract
    tx_hash = f"0x{uuid.uuid4().hex[:64]}"
    
    return {
        "success": True,
        "transaction_hash": tx_hash,
        "network": "Scroll Sepolia Testnet",
        "mock": True
    }

@api_router.get("/blockchain/records/{deudor_id}")
async def get_blockchain_records(deudor_id: int, request: Request):
    """Mock: Get records from blockchain"""
    await get_current_user(request)
    
    # Mock: Return same data as DB for now
    records = await db.tax_records.find({"ID_DEUDOR": deudor_id}, {"_id": 0}).to_list(10)
    
    return {
        "records": records,
        "blockchain_verified": True,
        "network": "Scroll Sepolia",
        "mock": True
    }

# ============ PAYMENT MOCK ENDPOINTS ============
@api_router.post("/payments/crypto")
async def process_crypto_payment(payment_data: dict, request: Request):
    """Mock: Process crypto payment via Privy"""
    user = await get_current_user(request)
    
    # Mock payment processing
    return {
        "success": True,
        "payment_id": str(uuid.uuid4()),
        "amount": payment_data.get("amount"),
        "wallet_address": payment_data.get("wallet_address"),
        "status": "completed",
        "mock": True
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()