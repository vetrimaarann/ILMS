#!/usr/bin/env python3
"""
Seed script to populate sample marks system data for testing.
Creates subjects, grade scales, and class-teacher mappings.
"""

from sqlalchemy import create_engine, text
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://postgres:postgres@localhost:5432/ilms"
)

engine = create_engine(DATABASE_URL)

def seed_marks_data():
    """
    Seed marks system with sample data.
    Assumes:
    - Tenant 2 (Sunkidz) exists
    - Branch 1 exists
    - Classes exist
    - Staff/teachers exist
    """
    
    with engine.begin() as conn:
        print("\n" + "="*60)
        print("SEEDING MARKS SYSTEM DATA")
        print("="*60 + "\n")
        
        # 1. Create Subjects
        print("[1] Creating subjects...")
        
        subjects = [
            ("ENG", "English", "English Language"),
            ("KAN", "Kannada", "Kannada Language"),
            ("HIN", "Hindi", "Hindi Language"),
            ("MATH", "Mathematics", "Mathematics"),
            ("GK", "General Knowledge", "General Knowledge"),
            ("SCI", "Science", "Science"),
            ("SST", "Social Studies", "Social Studies"),
            ("ART", "Art", "Art & Drawing"),
        ]
        
        for code, name, desc in subjects:
            # Check if already exists
            result = conn.execute(
                text(
                    """
                    SELECT id FROM academics.subjects
                    WHERE tenant_id = 2 AND code = :code AND deleted_at IS NULL
                    LIMIT 1
                    """
                ),
                {"code": code}
            ).scalar()
            
            if not result:
                conn.execute(
                    text(
                        """
                        INSERT INTO academics.subjects (tenant_id, name, code, description, is_active)
                        VALUES (2, :name, :code, :desc, true)
                        """
                    ),
                    {"name": name, "code": code, "desc": desc}
                )
                print(f"  ✓ Created subject: {name} ({code})")
            else:
                print(f"  ℹ Subject already exists: {name} ({code})")
        
        # 2. Create Grade Scales for Tenant 2
        print("\n[2] Creating grade scales...")
        
        grades = [
            ("A", 90, 100, "Excellent"),
            ("B", 75, 89, "Good"),
            ("C", 60, 74, "Satisfactory"),
            ("D", 50, 59, "Needs Improvement"),
            ("E", 35, 49, "Below Average"),
            ("F", 0, 34, "Fail"),
        ]
        
        for grade, from_marks, to_marks, desc in grades:
            # Check if already exists
            result = conn.execute(
                text(
                    """
                    SELECT id FROM academics.grade_scales
                    WHERE tenant_id = 2 AND grade_letter = :grade AND is_active = true
                    LIMIT 1
                    """
                ),
                {"grade": grade}
            ).scalar()
            
            if not result:
                conn.execute(
                    text(
                        """
                        INSERT INTO academics.grade_scales 
                        (tenant_id, grade_letter, marks_from, marks_to, description, is_active)
                        VALUES (2, :grade, :from, :to, :desc, true)
                        """
                    ),
                    {"grade": grade, "from": from_marks, "to": to_marks, "desc": desc}
                )
                print(f"  ✓ Created grade: {grade} ({from_marks}-{to_marks}) - {desc}")
            else:
                print(f"  ℹ Grade scale already exists: {grade}")
        
        # 3. Get staff users and assign them as class teachers
        print("\n[3] Assigning teachers to classes...")
        
        # Get 2-3 staff members to assign as teachers
        staff_result = conn.execute(
            text(
                """
                SELECT DISTINCT u.id, u.full_name
                FROM people.users u
                WHERE u.tenant_id = 2 
                  AND u.role_id = (SELECT id FROM people.roles WHERE role_name = 'staff')
                  AND u.deleted_at IS NULL
                LIMIT 3
                """
            )
        ).mappings().all()
        
        if not staff_result:
            print("  ⚠ No staff members found. Skipping teacher assignments.")
            print("    (Add staff users first, then run this script again)")
        else:
            # Get classes
            classes = conn.execute(
                text(
                    """
                    SELECT id, name, branch_id FROM academics.classes
                    WHERE tenant_id = 2 AND deleted_at IS NULL
                    LIMIT 3
                    """
                )
            ).mappings().all()
            
            if not classes:
                print("  ⚠ No classes found. Skipping teacher assignments.")
            else:
                # Get subjects
                subjects = conn.execute(
                    text(
                        """
                        SELECT id, name FROM academics.subjects
                        WHERE tenant_id = 2 AND deleted_at IS NULL
                        LIMIT 5
                        """
                    )
                ).mappings().all()
                
                subject_list = list(subjects)
                
                for idx, staff in enumerate(staff_result):
                    staff_id = int(staff["id"])
                    staff_name = staff["full_name"]
                    
                    # Assign to first class
                    if classes:
                        class_info = classes[0]
                        class_id = int(class_info["id"])
                        branch_id = int(class_info["branch_id"])
                        
                        # Check if already assigned
                        existing = conn.execute(
                            text(
                                """
                                SELECT id FROM academics.class_teachers
                                WHERE teacher_user_id = :teacher_id
                                  AND class_id = :class_id
                                  AND deleted_at IS NULL
                                LIMIT 1
                                """
                            ),
                            {"teacher_id": staff_id, "class_id": class_id}
                        ).scalar()
                        
                        if not existing:
                            # Assign to all subjects
                            for subject in subject_list:
                                subject_id = int(subject["id"])
                                
                                conn.execute(
                                    text(
                                        """
                                        INSERT INTO academics.class_teachers
                                        (tenant_id, branch_id, class_id, teacher_user_id, subject_id, 
                                         is_class_teacher, assigned_date)
                                        VALUES (2, :branch_id, :class_id, :teacher_id, :subject_id, false, CURRENT_DATE)
                                        """
                                    ),
                                    {
                                        "branch_id": branch_id,
                                        "class_id": class_id,
                                        "teacher_id": staff_id,
                                        "subject_id": subject_id,
                                    }
                                )
                            
                            # Set as class teacher (one subject)
                            if subject_list:
                                conn.execute(
                                    text(
                                        """
                                        UPDATE academics.class_teachers
                                        SET is_class_teacher = true
                                        WHERE teacher_user_id = :teacher_id
                                          AND class_id = :class_id
                                          AND subject_id = :subject_id
                                          AND deleted_at IS NULL
                                        """
                                    ),
                                    {
                                        "teacher_id": staff_id,
                                        "class_id": class_id,
                                        "subject_id": int(subject_list[0]["id"]),
                                    }
                                )
                            
                            print(f"  ✓ Assigned {staff_name} to Class 1 ({len(subject_list)} subjects)")
                        else:
                            print(f"  ℹ Already assigned: {staff_name}")
        
        print("\n" + "="*60)
        print("MARKS SYSTEM DATA SEEDING COMPLETE")
        print("="*60 + "\n")
        
        print("Next steps:")
        print("  1. Login as a staff member / class teacher")
        print("  2. Call: GET /marks/teachers/classes")
        print("  3. Select a class and start entering marks")
        print("  4. Use: POST /marks/entry with student_id, subject_id, marks, etc.")
        print("\n")

if __name__ == "__main__":
    try:
        seed_marks_data()
    except Exception as e:
        print(f"\n✗ Error during seeding: {e}\n")
        exit(1)
