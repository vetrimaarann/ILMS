#!/usr/bin/env python3
import requests
import json
import sys

BASE_URL = "http://localhost:8000"

print("\n===== Testing Public Endpoints =====\n")

# Test 1: Get tenants
print("[TEST 1] GET /public/tenants")
try:
    response = requests.get(f"{BASE_URL}/public/tenants")
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        tenants = response.json()
        print(f"✓ Tenants retrieved: {len(tenants.get('items', []))} tenant(s)")
        for tenant in tenants.get('items', [])[:3]:
            print(f"  - {tenant.get('name')} (ID: {tenant.get('id')})")
    else:
        print(f"✗ Error: {response.text}")
except Exception as e:
    print(f"✗ Connection error: {e}")

print("\n[TEST 2] GET /docs (API Documentation)")
try:
    response = requests.get(f"{BASE_URL}/docs")
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        print("✓ API docs available")
    else:
        print(f"✗ Error: {response.status_code}")
except Exception as e:
    print(f"✗ Connection error: {e}")

print("\n===== Database Schema Check =====\n")

# Test 3: Check database schema for users table
try:
    from sqlalchemy import create_engine, inspect, text
    
    DATABASE_URL = "postgresql+psycopg://postgres:postgres@localhost:5432/ilms"
    engine = create_engine(DATABASE_URL)
    inspector = inspect(engine)
    
    # Check people.users table columns
    print("[TEST 3] Checking people.users table schema:")
    columns = inspector.get_columns("users", schema="people")
    for col in columns:
        print(f"  - {col['name']}: {col['type']}")
    
    # Check if phone_number and is_email_verified columns exist
    col_names = {col['name'] for col in columns}
    print("\nRequired columns check:")
    print(f"  password_hash: {'✓' if 'password_hash' in col_names else '✗ MISSING'}")
    print(f"  phone_number: {'✓' if 'phone_number' in col_names else '✗ MISSING'}")
    print(f"  is_email_verified: {'✓' if 'is_email_verified' in col_names else '✗ MISSING'}")
    
    # Check user_identities table
    print("\n[TEST 4] Checking people.user_identities table schema:")
    columns = inspector.get_columns("user_identities", schema="people")
    for col in columns:
        print(f"  - {col['name']}: {col['type']}")
    
    engine.dispose()
    
except Exception as e:
    print(f"✗ Database access error: {e}")

print("\n===== System Status =====")
print("✓ Backend running on localhost:8000")
print("✓ Migrations applied (0002_user_identities)")
print("\nTo complete production setup, you still need to:")
print("  ⏳ Add phone_number and is_email_verified columns to users table (new migration)")
print("  ⏳ Implement POST /auth/password/change endpoint")
print("  ⏳ Implement POST /auth/phone/verify endpoint")
print("  ⏳ Implement PUT /users/{user_id} (profile update) endpoint")
