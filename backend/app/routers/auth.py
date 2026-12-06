from datetime import datetime, timedelta, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from pwdlib import PasswordHash
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import get_db
from ..models import User
from ..schemas import (
    RegisterRequest,
    LoginRequest,
    TokenResponse,
    UserOut,
    IdentityDemoRequest,
    IdentityStatusOut,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

settings = get_settings()
password_hash = PasswordHash.recommended()
bearer_scheme = HTTPBearer(auto_error=False)


def normalize_mobile(mobile_number: str) -> str:
    """Normalize mobile numbers for consistent registration and login."""
    return "".join(character for character in mobile_number if character.isdigit())


def create_access_token(user_id: int) -> str:
    expires = datetime.now(timezone.utc) + timedelta(
        minutes=settings.access_token_expire_minutes
    )
    payload = {"sub": str(user_id), "exp": expires}
    return jwt.encode(payload, settings.secret_key, algorithm="HS256")


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or missing authentication token",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if credentials is None:
        raise unauthorized

    try:
        payload = jwt.decode(
            credentials.credentials,
            settings.secret_key,
            algorithms=["HS256"],
        )
        user_id = int(payload.get("sub"))
    except (JWTError, TypeError, ValueError):
        raise unauthorized

    user = db.query(User).filter(User.id == user_id).first()

    if user is None or not user.is_active:
        raise unauthorized

    return user


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(
    request: RegisterRequest,
    db: Session = Depends(get_db),
):
    mobile = normalize_mobile(request.mobile_number)

    if len(mobile) < 10 or len(mobile) > 15:
        raise HTTPException(status_code=400, detail="Enter a valid mobile number")

    existing_user = db.query(User).filter(User.mobile_number == mobile).first()
    if existing_user:
        raise HTTPException(status_code=409, detail="Mobile number already registered")

    email = str(request.email).lower() if request.email else None
    if email:
        existing_email = db.query(User).filter(User.email == email).first()
        if existing_email:
            raise HTTPException(status_code=409, detail="Email already registered")

    user = User(
        name=request.name.strip(),
        mobile_number=mobile,
        email=email,
        hashed_password=password_hash.hash(request.password),
        is_active=True,
        identity_status="not_started",
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


@router.post("/login", response_model=TokenResponse)
def login(
    request: LoginRequest,
    db: Session = Depends(get_db),
):
    mobile = normalize_mobile(request.mobile_number)

    user = db.query(User).filter(User.mobile_number == mobile).first()

    if user is None or not password_hash.verify(
        request.password, user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect mobile number or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is inactive")

    return TokenResponse(access_token=create_access_token(user.id))


@router.get("/me", response_model=UserOut)
def get_my_account(current_user: User = Depends(get_current_user)):
    return current_user


@router.get("/identity/status", response_model=IdentityStatusOut)
def get_identity_status(
    current_user: User = Depends(get_current_user),
):
    is_demo = current_user.identity_provider == "demo"

    if current_user.identity_status == "demo_passed":
        message = (
            "Demo identity check completed. This is a simulation, "
            "not a real Aadhaar or UIDAI verification."
        )
    else:
        message = (
            "Identity verification has not been completed. "
            "An authorised integration is required for real verification."
        )

    return IdentityStatusOut(
        identity_status=current_user.identity_status,
        identity_provider=current_user.identity_provider,
        identity_reference=current_user.identity_reference,
        identity_verified_at=current_user.identity_verified_at,
        message=message,
        is_real_uidai_verification=False,
    )


@router.post("/identity/demo-verify", response_model=IdentityStatusOut)
def demo_identity_verification(
    request: IdentityDemoRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not request.consent:
        raise HTTPException(
            status_code=400,
            detail="Consent is required to continue",
        )

    if not request.demo_acknowledged:
        raise HTTPException(
            status_code=400,
            detail="You must acknowledge that this is only a demo",
        )

    now = datetime.utcnow()

    current_user.identity_status = "demo_passed"
    current_user.identity_provider = "demo"
    current_user.identity_reference = f"CIVORA-DEMO-{uuid4().hex[:12].upper()}"
    current_user.identity_verified_at = now
    current_user.identity_consent_at = now
    current_user.identity_consent_version = "1.0"

    db.commit()
    db.refresh(current_user)

    return IdentityStatusOut(
        identity_status=current_user.identity_status,
        identity_provider=current_user.identity_provider,
        identity_reference=current_user.identity_reference,
        identity_verified_at=current_user.identity_verified_at,
        message=(
            "Demo identity check completed successfully. "
            "This is simulated verification only, not Aadhaar or UIDAI verification."
        ),
        is_real_uidai_verification=False,
    )
