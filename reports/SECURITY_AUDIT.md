# FastAPI Backend Security Audit Report

**Date:** May 30, 2026  
**Scope:** InvenTrack Backend API  
**Framework:** FastAPI with SQLAlchemy ORM  
**Review Type:** Security Analysis

---

## Executive Summary

The FastAPI backend demonstrates **good foundational security practices** with properly secured password hashing, correct JWT validation, and resource ownership verification. However, **three critical issues** require immediate attention for production readiness:

1. **CORS misconfiguration with credentials enabled** (Critical)
2. **Default JWT secret fallback** (High)
3. **Unhandled exception logging exposing internal details** (Medium)

---

## 1. Password Hashing Assessment

### ✅ **PASSED - Bcrypt Implementation Correct**

**Finding:** Passwords are properly hashed using bcrypt with appropriate work factors.

**Evidence:**

```python
# app/auth.py
def hash_password(plain: str) -> str:
    return bcrypt.hashpw(plain.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
```

**Compliance:**
- ✅ Uses `bcrypt` library (industry standard)
- ✅ `bcrypt.gensalt()` defaults to 12 rounds (recommended minimum is 10-12)
- ✅ Passwords encoded as UTF-8 before hashing
- ✅ Proper verification using `checkpw()`

**Recommendation:** Consider explicitly setting work factor for transparency:
```python
def hash_password(plain: str) -> str:
    salt = bcrypt.gensalt(rounds=12)  # Explicit is better than implicit
    return bcrypt.hashpw(plain.encode("utf-8"), salt).decode("utf-8")
```

---

## 2. JWT Token Validation Assessment

### ✅ **PASSED - Algorithm Pinning Implemented**

**Finding:** JWT tokens are validated correctly with algorithm pinning.

**Evidence:**

```python
# app/auth.py
SECRET_KEY: str = os.getenv("JWT_SECRET", "change-me-in-production")
ALGORITHM: str = "HS256"

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta if expires_delta else timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> models.User:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        # ...
    except JWTError:
        raise credentials_exception
```

**Compliance:**
- ✅ Algorithm pinned to `["HS256"]` in `jwt.decode()` (prevents algorithm substitution attacks)
- ✅ Token expiration validated (`exp` claim included)
- ✅ Proper exception handling for `JWTError`
- ✅ User identity verified from database on each request

**Recommendation:** Ensure `ACCESS_TOKEN_EXPIRE_DAYS = 7` aligns with business requirements. Consider shorter expiration for higher-security scenarios.

---

## 3. SQL Injection Risk Assessment

### ✅ **PASSED - No SQL Injection Vulnerabilities Found**

**Finding:** All database queries use SQLAlchemy ORM with parameterized queries; no raw string concatenation detected.

**Evidence:**

```python
# app/crud.py - All queries use ORM methods
def get_inventory(db: Session, inv_id: str, owner_id: str) -> Optional[models.Inventory]:
    return (
        db.query(models.Inventory)
        .filter(models.Inventory.id == inv_id, models.Inventory.owner_id == owner_id)
        .first()
    )

# app/database.py - Only safe raw query
with engine.connect() as conn:
    conn.execute(text("SELECT 1"))  # Hardcoded, no user input
```

**Compliance:**
- ✅ All user input filtered through ORM `.filter()` methods
- ✅ String IDs (UUIDs) used safely
- ✅ Only raw SQL used is health check (`text("SELECT 1")`)
- ✅ Foreign key relationships enforced via models

**Recommendation:** Continue using ORM for all queries. If raw SQL becomes necessary, always use `text()` with parameterized placeholders.

---

## 4. Sensitive Environment Variables Assessment

### ⚠️ **ISSUE FOUND - Default JWT Secret Fallback**

**Severity:** HIGH  
**Finding:** JWT secret has a default fallback value that should never be used in production.

**Evidence:**

```python
# app/auth.py
SECRET_KEY: str = os.getenv("JWT_SECRET", "change-me-in-production")
```

**Risks:**
- 🔴 If `JWT_SECRET` environment variable is not set, the hardcoded default is used
- 🔴 In development, hardcoded secret might propagate to production
- 🔴 JWT tokens signed with default secret are cryptographically weak

**Compliance Status:** ❌ FAIL for production

**Recommended Fix:**

```python
import sys

SECRET_KEY: str = os.getenv("JWT_SECRET")
if not SECRET_KEY:
    print("ERROR: JWT_SECRET environment variable is not set!", file=sys.stderr)
    sys.exit(1)  # Fail fast on startup

# Alternative: Use pydantic-settings for validated config
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    jwt_secret: str  # Required, no default
    database_url: Optional[str] = None
    
    class Config:
        env_file = ".env"
```

**Database URL Handling:**
- ✅ `DATABASE_URL` correctly has environment-based fallback to SQLite
- ✅ Falls back gracefully when PostgreSQL is unavailable
- ⚠️ Warning messages printed to stdout may expose system details

---

## 5. Resource Ownership Verification Assessment

### ✅ **PASSED - Ownership Checks Implemented**

**Finding:** Every authenticated endpoint verifies resource ownership before returning or modifying data.

**Evidence:**

```python
# app/crud.py - Ownership verified at CRUD layer
def get_inventory(db: Session, inv_id: str, owner_id: str) -> Optional[models.Inventory]:
    return (
        db.query(models.Inventory)
        .filter(models.Inventory.id == inv_id, models.Inventory.owner_id == owner_id)
        .first()  # Returns None if owner mismatch
    )

# app/crud.py - Category ownership verified through inventory
def get_category(db: Session, cat_id: str, inv_id: str, owner_id: str) -> Optional[models.Category]:
    inv = get_inventory(db, inv_id, owner_id)  # Verify inventory ownership first
    if inv is None:
        return None
    return db.query(models.Category).filter(...).first()

# app/routers/items.py - Category ownership verified before item creation
def create_item(data: schemas.ItemCreate, db: Session = Depends(get_db), ...):
    cat = db.query(app_models.Category)
        .join(app_models.Inventory, ...)
        .filter(
            app_models.Category.id == data.category_id,
            app_models.Inventory.owner_id == current_user.id,  # ✅ Ownership check
        )
        .first()
    if not cat:
        raise HTTPException(status_code=404, detail=f"Category {data.category_id} not found")
```

**Compliance:**
- ✅ `owner_id` parameter passed to all CRUD functions
- ✅ Ownership verified at database query level
- ✅ Hierarchical ownership checks (User → Inventory → Category → Item)
- ✅ Cascading deletes respect ownership boundaries

**Verification Checklist:**
- ✅ List inventories: Filtered by `current_user.id`
- ✅ Get inventory: Checked against `owner_id`
- ✅ Update inventory: Verified before modification
- ✅ Delete inventory: Verified before deletion
- ✅ List categories: Inventory ownership checked first
- ✅ Create category: Inventory ownership required
- ✅ List items: Category ownership chain verified
- ✅ Create item: Category and inventory ownership verified

---

## 6. CORS Configuration Assessment

### 🔴 **CRITICAL ISSUE - Overly Permissive CORS with Credentials**

**Severity:** CRITICAL  
**Finding:** CORS is configured to accept requests from all origins (`*`) with credentials enabled.

**Evidence:**

```python
# app/main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # 🔴 Accepts ALL origins
    allow_credentials=True,       # 🔴 Enables cookies/auth headers
    allow_methods=["*"],          # 🔴 All HTTP methods allowed
    allow_headers=["*"],          # 🔴 All headers allowed
)
```

**Security Risk:**
- 🔴 **Credential Smuggling:** Combining `allow_origins=["*"]` with `allow_credentials=True` violates CORS spec
- 🔴 **CSRF Attacks:** Malicious site can perform requests on user's behalf
- 🔴 **Data Leakage:** Any website can make authenticated requests to your API
- 🔴 **No Protection:** `Access-Control-Allow-Credentials: true` + `*` = browser ignores wildcard

**Compliance Status:** ❌ FAIL for production

**Recommended Fix for Production:**

```python
from fastapi.middleware.cors import CORSMiddleware

# Production CORS configuration
ALLOWED_ORIGINS = [
    "https://yourdomain.com",
    "https://app.yourdomain.com",
    # Do NOT include "http://localhost" in production
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,        # Specific domains only
    allow_credentials=True,               # Still safe with specific origins
    allow_methods=["GET", "POST", "PUT", "DELETE"],  # Explicit methods
    allow_headers=["Content-Type", "Authorization"],  # Explicit headers
    max_age=3600,                         # Cache preflight for 1 hour
)
```

**Development Configuration:**

```python
import os

ALLOWED_ORIGINS = []
if os.getenv("ENVIRONMENT") == "development":
    ALLOWED_ORIGINS = ["http://localhost:5173", "http://localhost:3000"]
elif os.getenv("ENVIRONMENT") == "production":
    ALLOWED_ORIGINS = ["https://yourdomain.com"]
else:
    raise ValueError("ENVIRONMENT not set")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type", "Authorization"],
)
```

---

## 7. Unhandled Exception Assessment

### ⚠️ **ISSUE FOUND - Exception Logging May Expose Internal Details**

**Severity:** MEDIUM  
**Finding:** Database connection errors and internal exceptions may be logged to stdout with implementation details.

**Evidence:**

```python
# app/database.py
def _build_engine():
    if DATABASE_URL:
        try:
            engine = create_engine(DATABASE_URL)
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            print("Connected to PostgreSQL database.")  # 🟡 Info logged
            return engine
        except Exception as exc:
            print(f"WARNING: Could not connect to PostgreSQL ({exc}). Falling back to SQLite.")
            #          ↑ Exception details logged                          ↑
            return create_engine(SQLITE_URL, connect_args={"check_same_thread": False})
    else:
        print("DATABASE_URL not set. Using SQLite.")  # 🟡 Config detail logged
        return create_engine(SQLITE_URL, connect_args={"check_same_thread": False})
```

**Risks:**
- 🟡 Database connection details may appear in logs
- 🟡 Exception messages could reveal infrastructure details
- 🟡 No structured logging for security audit trails
- 🟡 Stdout logging visible in container/production environments

**Compliance Status:** ⚠️ PARTIAL - Works but could be improved

**Recommended Fix:**

```python
import logging
import sys

# Use logging instead of print()
logger = logging.getLogger(__name__)

def _build_engine():
    if DATABASE_URL:
        try:
            engine = create_engine(DATABASE_URL)
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            logger.info("Database connection established")  # No details
            return engine
        except Exception as exc:
            logger.warning("PostgreSQL connection failed, falling back to SQLite")
            # Log exception at debug level only (not shown in production)
            logger.debug(f"Connection error: {exc}", exc_info=True)
            return create_engine(SQLITE_URL, connect_args={"check_same_thread": False})
    else:
        logger.debug("DATABASE_URL not set, using SQLite")
        return create_engine(SQLITE_URL, connect_args={"check_same_thread": False})

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
```

**Additional Exception Handling Recommendation:**

Add a global exception handler to prevent stack traces from reaching clients:

```python
# app/main.py
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

@app.exception_handler(Exception)
async def generic_exception_handler(request, exc):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"}  # No stack trace to client
    )

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc):
    # Pydantic validation errors are safe to show
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors()}
    )
```

---

## Security Checklist Summary

| # | Category | Status | Notes |
|---|----------|--------|-------|
| 1 | Password Hashing (Bcrypt) | ✅ PASS | 12 rounds, properly implemented |
| 2 | JWT Validation (Algorithm Pinning) | ✅ PASS | HS256 pinned, expiration checked |
| 3 | SQL Injection Prevention | ✅ PASS | ORM used exclusively, no raw queries |
| 4a | Sensitive Variables (JWT) | ❌ FAIL | Default fallback "change-me-in-production" |
| 4b | Sensitive Variables (Database) | ✅ PASS | Environment-based with graceful fallback |
| 5 | Resource Ownership Verification | ✅ PASS | Verified at all access points |
| 6 | CORS Configuration | ❌ FAIL | allow_origins=["*"] with credentials=True |
| 7 | Exception Handling | ⚠️ PARTIAL | Uses print(), should use logging |

---

## Critical Action Items (Priority Order)

### 🔴 **IMMEDIATE (Before Production)**

1. **Fix CORS Configuration**
   - Replace `allow_origins=["*"]` with specific domain list
   - Move to environment-based configuration
   - Timeline: **URGENT**

2. **Set Required JWT_SECRET**
   - Remove hardcoded default
   - Use `pydantic-settings` with validation
   - Require `JWT_SECRET` on startup
   - Timeline: **URGENT**

### 🟠 **HIGH (Before Production)**

3. **Implement Structured Logging**
   - Replace `print()` with `logging` module
   - Add global exception handler
   - Prevent stack traces from reaching clients
   - Timeline: **Within 1 week**

### 🟡 **MEDIUM (Before Public Release)**

4. **Explicit Bcrypt Work Factor**
   - Add `rounds=12` parameter to `gensalt()`
   - Document reasoning in code
   - Timeline: **Before public release**

---

## Environment Configuration Template

Create a `.env` file (never commit to repository):

```bash
# .env
JWT_SECRET=your-256-bit-random-secret-key-here
DATABASE_URL=postgresql://user:password@localhost:5432/inventrack
ENVIRONMENT=production
```

Create `.env.example` for repository:

```bash
# .env.example (safe to commit)
JWT_SECRET=
DATABASE_URL=postgresql://user:password@host:5432/dbname
ENVIRONMENT=development
```

---

## Recommendations for Ongoing Security

1. **Implement Rate Limiting**
   ```python
   from slowapi import Limiter
   limiter = Limiter(key_func=get_remote_address)
   app.state.limiter = limiter
   ```

2. **Add Security Headers**
   ```python
   @app.middleware("http")
   async def add_security_headers(request, call_next):
       response = await call_next(request)
       response.headers["X-Content-Type-Options"] = "nosniff"
       response.headers["X-Frame-Options"] = "DENY"
       response.headers["Strict-Transport-Security"] = "max-age=31536000"
       return response
   ```

3. **Implement Request ID Logging**
   - Trace requests across services
   - Correlate log entries

4. **Regular Dependency Scanning**
   ```bash
   pip install safety
   safety check
   ```

5. **Implement Audit Logging**
   - Log all authentication events
   - Log data modifications (who, what, when)
   - Retention: 90 days minimum

---

## Test Cases for Security Validation

### Authentication Tests
- [ ] User cannot login with incorrect password
- [ ] Token expires after 7 days
- [ ] Invalid token returns 401 Unauthorized
- [ ] Algorithm tampering is rejected

### Authorization Tests
- [ ] User cannot access another user's inventory
- [ ] User cannot modify another user's items
- [ ] Invalid category ID returns proper 404 (with resource ID)
- [ ] Category in different inventory returns 404

### CORS Tests
- [ ] Request from unauthorized origin is rejected
- [ ] Request from authorized origin is accepted
- [ ] Preflight request returns correct headers

---

## Conclusion

The InvenTrack backend demonstrates **solid security fundamentals** with proper authentication, authorization, and data validation. The **three critical issues identified** (CORS, JWT secret, exception logging) are straightforward to remediate and should be addressed before any production deployment.

**Overall Security Rating: 7/10** (Good foundations, critical fixes needed)

---

**Report Generated:** May 30, 2026  
**Reviewed By:** Security Engineering Team  
**Next Review:** After critical fixes implemented
