# Marks Management System

## Overview

Complete mark sheet management system for ILMS (International Learning Management System) with role-based access control, automatic grade calculation, and comprehensive tracking.

Based on the Sun Kidz mark card template provided.

---

## Database Schema

### Core Tables

#### 1. **academics.subjects**
```sql
Column             | Type          | Purpose
---                | ---           | ---
id                 | BIGSERIAL PK  | Subject ID
tenant_id          | BIGINT FK     | Multi-tenant isolation
name               | VARCHAR(100)  | Subject name (e.g., "English")
code               | VARCHAR(20)   | Subject code (e.g., "ENG")
description        | TEXT          | Optional description
is_active          | BOOLEAN       | Active/inactive flag
created_at         | TIMESTAMP     | Creation time
deleted_at         | TIMESTAMP     | Soft delete timestamp (NULL = active)
```

#### 2. **academics.assessment_types**
```sql
Code  | Name           | Description
---   | ---            | ---
PT    | Periodic Test  | Monthly/periodic assessments
CA    | Class Assessment | Daily class work assessment
HY    | Half Yearly    | Mid-term exam (6 months)
AN    | Annual         | Final/end of year exam
```

Pre-seeded with standard assessment types.

#### 3. **academics.grade_scales**
Defines grade boundaries for automatic grade calculation.

```sql
Default Scale:
Grade | Marks Range
---   | ---
A     | 90-100
B     | 75-89
C     | 60-74
D     | 50-59
E     | 35-49
F     | 0-34
```

#### 4. **academics.class_teachers**
Maps teachers to the classes and subjects they teach.

```sql
Column             | Type          | Purpose
---                | ---           | ---
id                 | BIGSERIAL PK  | Record ID
tenant_id          | BIGINT FK     | Multi-tenant
branch_id          | BIGINT FK     | School branch
class_id           | BIGINT FK     | Which class
teacher_user_id    | BIGINT FK     | Which teacher
subject_id         | BIGINT FK     | Which subject (nullable)
is_class_teacher   | BOOLEAN       | Primary class teacher flag
assigned_date      | DATE          | Assignment date
created_at         | TIMESTAMP     | Record creation
deleted_at         | TIMESTAMP     | Soft delete
```

**Important**: Teachers MUST be linked here before they can enter marks.

#### 5. **academics.marks**
The actual marks entered for each student.

```sql
Column                | Type          | Purpose
---                   | ---           | ---
id                    | BIGSERIAL PK  | Mark ID
tenant_id             | BIGINT FK     | Multi-tenant isolation
branch_id             | BIGINT FK     | School branch
student_id            | BIGINT FK     | Which student
class_id              | BIGINT FK     | Which class
subject_id            | BIGINT FK     | Which subject
assessment_type_id    | SMALLINT FK   | PT/CA/HY/AN
term                  | INT           | Term number (1 or 2)
marks                 | INT           | Marks obtained (0-100)
grade                 | CHAR(1)       | Calculated grade (A-F)
grade_id              | SMALLINT FK   | Grade scale reference
remarks               | TEXT          | Optional teacher remarks
entered_by_user_id    | BIGINT FK     | Teacher who entered
entered_at            | TIMESTAMP     | When entered
updated_at            | TIMESTAMP     | Last update
deleted_at            | TIMESTAMP     | Soft delete (NULL = active)
```

**Unique Constraint**: One mark per (student, subject, assessment_type, term)

#### 6. **academics.co_scholastic_areas**
Non-academic skill areas for assessment.

```sql
Pre-seeded Areas:
- Drawing and Coloring
- Emotional Stability
- Adaptability
- Confidence
- Hygiene & Cleanliness
- Discipline
```

#### 7. **academics.co_scholastic_grades**
Track non-academic skill grades for students.

```sql
Column                    | Type          | Purpose
---                       | ---           | ---
id                        | BIGSERIAL PK  | Record ID
tenant_id                 | BIGINT FK     | Multi-tenant
student_id                | BIGINT FK     | Which student
class_id                  | BIGINT FK     | Which class
co_scholastic_area_id     | SMALLINT FK   | Which area
term                      | INT           | Term (1 or 2)
grade                     | CHAR(1)       | Grade (A-F)
remarks                   | TEXT          | Optional remarks
entered_by_user_id        | BIGINT FK     | Teacher who entered
entered_at                | TIMESTAMP     | When entered
updated_at                | TIMESTAMP     | Last update
deleted_at                | TIMESTAMP     | Soft delete
```

---

## API Endpoints

All authenticated endpoints require:
- **Authorization**: Bearer {firebase_id_token}
- **X-Tenant-Id**: {school_id} header

### Teacher Endpoints

#### GET /marks/teachers/classes
Get all classes taught by the logged-in teacher.

**Access**: Staff/Teachers, Branch Coordinators

**Response**:
```json
{
  "items": [
    {
      "id": 1,
      "class_name": "Grade 1",
      "branch_name": "Main Campus",
      "subject_count": 5
    }
  ]
}
```

#### GET /marks/classes/{class_id}/students
Get all students enrolled in a class.

**Access**: Teachers of that class, Branch Coordinators

**Response**:
```json
{
  "items": [
    {
      "student_id": 101,
      "student_name": "John Doe",
      "admission_number": "ADM001",
      "class_roll_no": "1",
      "enrollment_status": "ACTIVE"
    }
  ]
}
```

#### GET /marks/classes/{class_id}/subjects
Get all subjects taught in a class.

**Access**: Teachers of that class, Branch Coordinators

**Response**:
```json
{
  "items": [
    { "id": 1, "name": "English", "code": "ENG" },
    { "id": 2, "name": "Mathematics", "code": "MATH" },
    { "id": 3, "name": "Hindi", "code": "HIN" }
  ]
}
```

### Mark Entry Endpoints

#### POST /marks/entry
Enter or update marks for a student.

**Access**: Subject teacher for that class OR Branch Coordinator

**Request Body**:
```json
{
  "student_id": 101,
  "subject_id": 1,
  "assessment_type_code": "PT",
  "term": 1,
  "marks": 85,
  "remarks": "Good performance"
}
```

**Response**:
```json
{
  "message": "Mark entered successfully",
  "mark_id": 501,
  "student_id": 101,
  "marks": 85,
  "grade": "B"
}
```

**Grade Calculation**:
- Automatically calculated based on tenant's grade scales
- For marks=85 → Grade A (if 90-100 is A) or Grade B (if 75-89 is B)
- Default: A(90-100), B(75-89), C(60-74), D(50-59), E(35-49), F(0-34)

#### GET /marks/classes/{class_id}/subjects/{subject_id}?assessment_type_code=PT&term=1
Get all marks for a class/subject combination.

**Query Parameters**:
- `assessment_type_code`: PT, CA, HY, or AN (default: PT)
- `term`: 1 or 2 (default: 1)

**Response**:
```json
{
  "class_id": 1,
  "subject_id": 1,
  "assessment_type": "PT",
  "term": 1,
  "items": [
    {
      "student_id": 101,
      "student_name": "John Doe",
      "admission_number": "ADM001",
      "class_roll_no": "1",
      "marks": 85,
      "grade": "B",
      "mark_id": 501,
      "remarks": "Good"
    },
    {
      "student_id": 102,
      "student_name": "Jane Smith",
      "admission_number": "ADM002",
      "class_roll_no": "2",
      "marks": null,
      "grade": null,
      "mark_id": null,
      "remarks": null
    }
  ]
}
```

#### PUT /marks/entry/{mark_id}
Update existing marks.

**Access**: Original teacher OR Branch Coordinator

**Request Body**:
```json
{
  "marks": 88,
  "remarks": "Correction made"
}
```

**Response**:
```json
{
  "message": "Mark updated successfully",
  "mark_id": 501,
  "marks": 88,
  "grade": "B"
}
```

### Student/Parent View Endpoints

#### GET /marks/student/{student_id}/overall?term=1
Get all marks for a student across all subjects.

**Access**: Staff viewing their class, Parents viewing their child, Student viewing self

**Response**:
```json
{
  "student_id": 101,
  "student_name": "John Doe",
  "term": 1,
  "marks": [
    {
      "subject_name": "English",
      "assessment_type": "Periodic Test",
      "assessment_code": "PT",
      "marks": 85,
      "grade": "B",
      "remarks": "Good"
    },
    {
      "subject_name": "Mathematics",
      "assessment_type": "Periodic Test",
      "assessment_code": "PT",
      "marks": 92,
      "grade": "A",
      "remarks": "Excellent"
    },
    {
      "subject_name": "Hindi",
      "assessment_type": "Periodic Test",
      "assessment_code": "PT",
      "marks": 78,
      "grade": "B",
      "remarks": null
    }
  ]
}
```

---

## Access Control Logic

### Who Can Enter Marks?

1. **Class Teachers**: Can enter marks for their assigned subjects in their classes
2. **Branch Coordinators**: Can enter marks for any class in their branch
3. **Admins**: Can enter marks system-wide

### Who Can View Marks?

1. **Teachers**: Their own classes/subjects
2. **Branch Coordinators**: Their entire branch
3. **Parents**: Their child's marks only
4. **Students**: Their own marks
5. **Admins**: System-wide access

### Who Can Modify Marks?

1. **Original Teacher**: Can update marks they entered
2. **Branch Coordinator**: Can update any marks in their branch
3. **Admin**: Can update any marks

### Branch Isolation

- Each teacher is assigned to a specific branch
- Branch coordinators can only oversee their branch
- Marks queries are automatically filtered by branch
- Multi-tenant isolation via tenant_id

---

## Implementation Details

### Grade Calculation Algorithm

```python
1. When marks are entered:
   - Query academics.grade_scales for tenant
   - Find grade_letter where marks_from <= input_marks <= marks_to
   - Store both numeric grade_id and letter grade
   - If no matching grade found, assign 'F'

2. When marks are updated:
   - Recalculate grade based on new marks value
   - Update both grade and grade_id fields
```

### Soft Delete Support

- All tables have `deleted_at` timestamp
- Active records: `WHERE deleted_at IS NULL`
- Deleted marks preserved for audit trail
- Can be restored: `UPDATE ... SET deleted_at = NULL`

### Data Validation

- **Marks**: Must be 0-100
- **Term**: Must be 1 or 2
- **Assessment Type**: Must be PT, CA, HY, or AN
- **Grade**: Calculated automatically (A-F)
- **Unique Constraint**: One mark per (student, subject, assessment_type, term)

---

## Setup Instructions

### 1. Create Subjects (Admin Console)

Insert into `academics.subjects`:
```sql
INSERT INTO academics.subjects (tenant_id, name, code, description, is_active)
VALUES
  (2, 'English', 'ENG', 'English Language', true),
  (2, 'Kannada', 'KAN', 'Kannada Language', true),
  (2, 'Hindi', 'HIN', 'Hindi Language', true),
  (2, 'Mathematics', 'MATH', 'Mathematics', true),
  (2, 'General Knowledge', 'GK', 'General Knowledge', true);
```

### 2. Assign Teachers to Classes

Insert into `academics.class_teachers`:
```sql
INSERT INTO academics.class_teachers 
  (tenant_id, branch_id, class_id, teacher_user_id, subject_id, is_class_teacher, assigned_date)
VALUES
  (2, 1, 1, 5, 1, false, '2026-02-23'),  -- Teacher 5 teaches English in Class 1
  (2, 1, 1, 6, 2, false, '2026-02-23'),  -- Teacher 6 teaches Math in Class 1
  (2, 1, 1, 5, NULL, true, '2026-02-23'); -- Teacher 5 is class teacher
```

### 3. Define Grade Scales (Admin)

Insert into `academics.grade_scales`:
```sql
INSERT INTO academics.grade_scales 
  (tenant_id, grade_letter, marks_from, marks_to, description, is_active)
VALUES
  (2, 'A', 90, 100, 'Excellent', true),
  (2, 'B', 75, 89, 'Good', true),
  (2, 'C', 60, 74, 'Satisfactory', true),
  (2, 'D', 50, 59, 'Needs Improvement', true),
  (2, 'E', 35, 49, 'Below Average', true),
  (2, 'F', 0, 34, 'Fail', true);
```

---

## Example Workflows

### Workflow 1: Class Teacher Entering Marks

```
1. Teachers logs in (Firebase Auth)
2. Calls: GET /marks/teachers/classes
   ↓ Returns: [Class 1, Class 2, ...]
3. Selects Class 1, Calls: GET /marks/classes/1/students
   ↓ Returns: All students in Class 1
4. Selects a subject, Calls: GET /marks/classes/1/subjects
   ↓ Returns: [English, Hindi, Math]
5. Starts entering marks:
   POST /marks/entry
   Body: {
     "student_id": 101,
     "subject_id": 1,
     "assessment_type_code": "PT",
     "term": 1,
     "marks": 85
   }
6. System automatically calculates grade (B)
7. Record stored in academics.marks
8. Confirmation: "Mark entered successfully"
```

### Workflow 2: Branch Coordinator Review

```
1. Coordinator logs in
2. Calls: GET /marks/teachers/classes
   ↓ Returns: ALL classes in their branch
3. Selects a class
4. Calls: GET /marks/classes/1/subjects/1
   ↓ Shows: Mark sheet with all students' marks
5. Can view/modify all marks in the branch
6. Can update remarks or correct marks
```

### Workflow 3: Parent Viewing Child's Marks

```
1. Parent logs in
2. Calls: GET /marks/student/101/overall?term=1
   ↓ Returns: All of child's marks for the term
3. Shows: Subject-wise performance with grades
4. Parents can only see their child's marks (access control)
```

---

## Error Handling

### Common Errors

| Status | Error | Solution |
|--------|-------|----------|
| 403 | "You don't teach this subject in this class" | Teacher not linked to class/subject in academics.class_teachers |
| 403 | "No access to this branch" | User not assigned to this branch |
| 404 | "Student not found" | Invalid student_id or student deleted |
| 404 | "Class not found" | Invalid class_id or class deleted |
| 400 | "Marks must be between 0 and 100" | Invalid marks value |
| 400 | "Invalid assessment type" | Must be PT, CA, HY, or AN |

---

## Future Enhancements

- [ ] Batch mark upload (Excel/CSV import)
- [ ] Attendance-based mark adjustments
- [ ] Internal assessment scoring rubrics
- [ ] Parent notifications when marks are published
- [ ] Mark moderation workflow (teacher → coordinator review)
- [ ] Report generation (progress cards, merit lists)
- [ ] Re-evaluation request workflow
- [ ] Normalization algorithms for different subjects
- [ ] Performance analytics dashboard
- [ ] Historical mark trend analysis

---

## Migration Info

**Database Migration**: 0004_marks_and_grades_schema

**Pre-seeded Data**:
- Assessment Types (PT, CA, HY, AN)
- Co-scholastic Areas (6 areas)

**Requires Manual Setup**:
- Subjects
- Grade scales
- Class-teacher assignments

---

## Security & Privacy

✅ **Multi-tenant Isolation**: Each school's data isolated by tenant_id

✅ **Role-based Access**: Teachers only see/modify their classes

✅ **Audit Trail**: All changes tracked with entered_by_user_id and timestamps

✅ **Soft Deletes**: No data loss, full audit history

✅ **Encryption Ready**: All sensitive data in transit (HTTPS in production)

