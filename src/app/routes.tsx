import { createBrowserRouter } from "react-router";
import { SchoolAdminDashboard } from "./components/dashboards/SchoolAdminDashboard";
import { CoordinatorDashboard } from "./components/dashboards/CoordinatorDashboard";
import { StaffDashboard } from "./components/dashboards/StaffDashboard";
import { ParentDashboard } from "./components/dashboards/ParentDashboard";
import { StudentDashboard } from "./components/dashboards/StudentDashboard";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { SchoolAdminLayout } from "./components/layouts/SchoolAdminLayout";
import { CoordinatorLayout } from "./components/layouts/CoordinatorLayout";
import { StaffLayout } from "./components/layouts/StaffLayout";
import { ParentLayout } from "./components/layouts/ParentLayout";
import { StudentLayout } from "./components/layouts/StudentLayout";
import { EnquiriesPage } from "./components/pages/school-admin/EnquiriesPage";
import { AdmissionsPage } from "./components/pages/school-admin/AdmissionsPage";
import { StudentsPage } from "./components/pages/school-admin/StudentsPage";
import { AttendancePage } from "./components/pages/school-admin/AttendancePage";
import { FeesPage } from "./components/pages/school-admin/FeesPage";
import { StaffPage } from "./components/pages/school-admin/StaffPage";
import { BranchesPage } from "./components/pages/school-admin/BranchesPage";
import { AcademicsPage } from "./components/pages/school-admin/AcademicsPage";
import { EventsPage } from "./components/pages/school-admin/EventsPage";
import { ReportsPage } from "./components/pages/school-admin/ReportsPage";
import { SettingsPage } from "./components/pages/school-admin/SettingsPage";
import { LoginPage } from "./components/pages/LoginPage";
import { ParentAttendancePage } from "./components/pages/parent/AttendancePage";
import { ParentFeesPage } from "./components/pages/parent/FeesPage";
import { StaffMyStudentsPage } from "./components/pages/staff/MyStudentsPage";
import { StaffMarkAttendancePage } from "./components/pages/staff/MarkAttendancePage";
import { StudentHomeworkPage } from "./components/pages/student/HomeworkPage";
import { StudentAttendancePage } from "./components/pages/student/StudentAttendancePage";
import { PlaceholderPage } from "./components/pages/PlaceholderPage";
import { Navigate } from "react-router";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/login" replace />,
    ErrorBoundary: ErrorBoundary,
  },
  {
    path: "/login",
    Component: LoginPage,
    ErrorBoundary: ErrorBoundary,
  },
  {
    path: "/school-admin",
    Component: SchoolAdminLayout,
    ErrorBoundary: ErrorBoundary,
    children: [
      {
        index: true,
        Component: SchoolAdminDashboard,
      },
      {
        path: "enquiries",
        Component: EnquiriesPage,
      },
      {
        path: "admissions",
        Component: AdmissionsPage,
      },
      {
        path: "students",
        Component: StudentsPage,
      },
      {
        path: "attendance",
        Component: AttendancePage,
      },
      {
        path: "fees",
        Component: FeesPage,
      },
      {
        path: "staff",
        Component: StaffPage,
      },
      {
        path: "branches",
        Component: BranchesPage,
      },
      {
        path: "academics",
        Component: AcademicsPage,
      },
      {
        path: "events",
        Component: EventsPage,
      },
      {
        path: "reports",
        Component: ReportsPage,
      },
      {
        path: "settings",
        Component: SettingsPage,
      },
    ],
  },
  {
    path: "/coordinator",
    Component: CoordinatorLayout,
    ErrorBoundary: ErrorBoundary,
    children: [
      {
        index: true,
        Component: CoordinatorDashboard,
      },
      {
        path: "enquiries",
        Component: EnquiriesPage,
      },
      {
        path: "admissions",
        Component: AdmissionsPage,
      },
      {
        path: "students",
        Component: StudentsPage,
      },
      {
        path: "attendance",
        Component: AttendancePage,
      },
      {
        path: "staff",
        Component: StaffPage,
      },
      {
        path: "events",
        Component: EventsPage,
      },
      {
        path: "reports",
        Component: ReportsPage,
      },
    ],
  },
  {
    path: "/staff",
    Component: StaffLayout,
    ErrorBoundary: ErrorBoundary,
    children: [
      {
        index: true,
        Component: StaffDashboard,
      },
      {
        path: "my-students",
        Component: StaffMyStudentsPage,
      },
      {
        path: "mark-attendance",
        Component: StaffMarkAttendancePage,
      },
      {
        path: "syllabus",
        Component: () => <PlaceholderPage title="Weekly Syllabus" description="View and update weekly syllabus" />,
      },
      {
        path: "upload-event",
        Component: () => <PlaceholderPage title="Upload Event" description="Upload event photos and updates" />,
      },
      {
        path: "events",
        Component: () => <PlaceholderPage title="View Events" description="View all school events" />,
      },
    ],
  },
  {
    path: "/parent",
    Component: ParentLayout,
    ErrorBoundary: ErrorBoundary,
    children: [
      {
        index: true,
        Component: ParentDashboard,
      },
      {
        path: "attendance",
        Component: ParentAttendancePage,
      },
      {
        path: "fees",
        Component: ParentFeesPage,
      },
      {
        path: "receipts",
        Component: () => <PlaceholderPage title="Receipts" description="Download fee receipts" />,
      },
      {
        path: "events",
        Component: () => <PlaceholderPage title="Events" description="View upcoming school events" />,
      },
      {
        path: "announcements",
        Component: () => <PlaceholderPage title="Announcements" description="View school announcements" />,
      },
      {
        path: "pickup",
        Component: () => <PlaceholderPage title="Pickup Authorization" description="Manage authorized pickup persons" />,
      },
      {
        path: "profile",
        Component: () => <PlaceholderPage title="Profile" description="Manage your profile" />,
      },
    ],
  },
  {
    path: "/student",
    Component: StudentLayout,
    ErrorBoundary: ErrorBoundary,
    children: [
      {
        index: true,
        Component: StudentDashboard,
      },
      {
        path: "homework",
        Component: StudentHomeworkPage,
      },
      {
        path: "attendance",
        Component: StudentAttendancePage,
      },
      {
        path: "events",
        Component: () => <PlaceholderPage title="Events" description="See all the fun events!" />,
      },
      {
        path: "marks",
        Component: () => <PlaceholderPage title="Marks" description="View your marks and progress" />,
      },
      {
        path: "profile",
        Component: () => <PlaceholderPage title="Profile" description="Your profile information" />,
      },
    ],
  },
  {
    path: "/dashboard",
    Component: SchoolAdminLayout,
    ErrorBoundary: ErrorBoundary,
    children: [
      {
        index: true,
        Component: SchoolAdminDashboard,
      },
    ],
  },
]);