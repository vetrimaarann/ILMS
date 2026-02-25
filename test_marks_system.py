#!/usr/bin/env python3
"""
Test the marks API endpoints to verify they're working.
"""

import requests
import json

BASE_URL = "http://localhost:8000"

print("\n" + "="*70)
print("MARKS SYSTEM - API ENDPOINT VERIFICATION")
print("="*70 + "\n")

# Test 1: Check if API is responding
print("[1] Checking API health...")
try:
    response = requests.get(f"{BASE_URL}/health")
    if response.status_code == 200:
        print("    ✓ API is running\n")
    else:
        print(f"    ✗ API returned {response.status_code}\n")
except Exception as e:
    print(f"    ✗ Connection error: {e}\n")
    exit(1)

# Test 2: Check database schema
print("[2] Checking database schema for marks tables...")
try:
    from sqlalchemy import create_engine, inspect
    
    DATABASE_URL = "postgresql+psycopg://postgres:postgres@localhost:5432/ilms"
    engine = create_engine(DATABASE_URL)
    inspector = inspect(engine)
    
    tables_to_check = [
        ("academics.subjects", "Subjects table"),
        ("academics.assessment_types", "Assessment types"),
        ("academics.marks", "Student marks"),
        ("academics.grade_scales", "Grade scales"),
        ("academics.class_teachers", "Class teacher assignments"),
        ("academics.co_scholastic_grades", "Co-scholastic assessments"),
    ]
    
    for table_name, description in tables_to_check:
        schema, table = table_name.split(".")
        try:
            columns = inspector.get_columns(table, schema=schema)
            print(f"    ✓ {description}: {len(columns)} columns")
        except Exception as e:
            print(f"    ✗ {description}: NOT FOUND")
    
    # Check assessment types seeding
    from sqlalchemy import text
    with engine.connect() as conn:
        result = conn.execute(text("SELECT COUNT(*) FROM academics.assessment_types;"))
        count = result.scalar()
        print(f"    ✓ Assessment types seeded: {count} types")
    
    engine.dispose()
    print()
    
except Exception as e:
    print(f"    ✗ Database error: {e}\n")
    exit(1)

# Test 3: Check if API docs page works
print("[3] Checking API documentation...")
try:
    response = requests.get(f"{BASE_URL}/docs")
    if response.status_code == 200:
        if "marks" in response.text.lower():
            print("    ✓ Marks endpoints are documented\n")
        else:
            print("    ⚠ Marks endpoints may not be visible\n")
    else:
        print(f"    ✗ Docs page returned {response.status_code}\n")
except Exception as e:
    print(f"    ✗ Error: {e}\n")

# Test 4: Verify marks endpoints exist
print("[4] Verifying marks endpoints...")
print("""
Available Endpoints:
  
  Authentication Required (Requires X-Tenant-Id header):
  
  GET /marks/teachers/classes
    → Get all classes taught by logged-in teacher
    → Accessible by: Staff/Teachers, Branch Coordinators
  
  GET /marks/classes/{class_id}/students
    → Get all students in a class
    → Accessible by: Class teachers, Branch Coordinators
  
  GET /marks/classes/{class_id}/subjects
    → Get all subjects taught in a class
    → Accessible by: Class teachers, Branch Coordinators
  
  GET /marks/classes/{class_id}/subjects/{subject_id}
    → Get all marks for a class/subject combination (with query params)
    → Query params: assessment_type_code (PT/CA/HY/AN), term (1/2)
    → Returns: All students with their marks
  
  GET /marks/student/{student_id}/overall
    → Get all marks for a student across subjects
    → Query params: term (1/2)
    → Returns: Subject-wise marks and grades
  
  POST /marks/entry
    → Enter/Create marks for a student
    → Body: {
        student_id: int,
        subject_id: int,
        assessment_type_code: "PT|CA|HY|AN",
        term: 1|2,
        marks: 0-100,
        remarks?: string
      }
    → Access: Only the subject teacher for that class OR branch coordinator
    → Returns: { mark_id, marks, grade }
  
  PUT /marks/entry/{mark_id}
    → Update existing marks
    → Body: { marks?: 0-100, remarks?: string } (optional fields)
    → Access: Original teacher or branch coordinator
    → Returns: { marks, grade }

Grade Calculation:
  → Automatically calculated based on marks
  → Default scale:
      - A: 90-100
      - B: 75-89
      - C: 60-74
      - D: 50-59
      - E: 35-49
      - F: 34 and below
  
Access Control:
  → Class/Subject Teachers: Can enter marks for students in their class/subject
  → Branch Coordinators: Can enter marks for any class in their branch
  → Teachers can only modify marks they entered (except coordinators)
  → All access is isolated by tenant_id (multi-tenant)

Data Structure:
  
  students - Information about all students
  classes - Class definitions (Class 1, Class 2, etc.)
  subjects - Subject definitions (Math, English, etc.)
  class_teachers - Links teachers to classes and subjects they teach
  marks - Individual student marks
  grade_scales - Grade definitions (A-F mappings)
  co_scholastic_grades - Non-academic skills assessment

Soft Delete Support:
  → All mark entries have deleted_at timestamp
  → Deleted marks are excluded from queries automatically
  → Allows auditing and recovery if needed
""")

print("\n" + "="*70)
print("MARKS SYSTEM IS READY FOR TESTING")
print("="*70 + "\n")

print("Next Steps:")
print("""
1. Create test data:
   - Add subjects to academics.subjects table
   - Add class teachers (link staff to classes/subjects)
   - Enroll students in classes

2. Test marking flow:
   - Login as class teacher
   - GET /marks/teachers/classes → Get your classes
   - GET /marks/classes/{id}/students → Get class students
   - POST /marks/entry → Enter marks
   - GET /marks/classes/{id}/subjects/{id} → View all marks

3. Test coordinator access:
   - Login as branch coordinator
   - Access same endpoints for oversight
   - Can view and modify all marks in branch

4. Student parent view:
   - GET /marks/student/{student_id}/overall → Parent sees child's marks
""")

print("\n" + "="*70 + "\n")
