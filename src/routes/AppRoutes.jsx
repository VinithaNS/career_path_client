import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import Home from "../pages/public/Home";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";

const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const StudentDashboard = lazy(() => import("../pages/student/StudentDashboard"));
const ParentDashboard = lazy(() => import("../pages/parent/ParentDashboard"));
const TeacherDashboard = lazy(() => import("../pages/teacher/TeacherDashboard"));
const CounselorDashboard = lazy(() =>
  import("../pages/counselor/CounselorDashboard")
);

const CourseLearningPath = lazy(() =>
  import("../components/courseLearningPath/CourseLearningPath")
);
const DepartmentDetails = lazy(() =>
  import("../components/department/DepartmentDetails")
);
const CategoryCoursesDetail = lazy(() =>
  import("../components/eleventhGroup/CategoryCoursesDetail")
);
const EleventhGroupDetail = lazy(() =>
  import("../components/eleventhGroup/EleventhGroupDetails")
);
const Roadmap = lazy(() => import("../components/roadmap/Roadmap"));
const RoadmapDetails = lazy(() =>
  import("../components/roadmap/RoadmapDetails")
);
const AIConversation = lazy(() => import("../pages/ai/AIConversation"));
const AIRecommendation = lazy(() => import("../pages/ai/AIRecommendation"));
const AIReplaceTracker = lazy(() => import("../pages/ai/AIReplaceTracker"));
const AISupport = lazy(() => import("../pages/ai/AISupport"));
const AITools = lazy(() => import("../pages/ai/AITools"));
const Assessments = lazy(() => import("../pages/assessment/Assessment"));
const AssessmentDetails = lazy(() =>
  import("../pages/assessment/AssessmentDetails")
);
const AssessmentResult = lazy(() =>
  import("../pages/assessment/AssessmentResult")
);
const TakeAssessment = lazy(() =>
  import("../pages/assessment/TakeAssessment")
);
const CompleteProfile = lazy(() => import("../pages/auth/CompleteProfile"));
const Login = lazy(() => import("../pages/auth/Login"));
const Register = lazy(() => import("../pages/auth/Register"));
const Careers = lazy(() => import("../pages/careers/Careers"));
const CareerDetails = lazy(() => import("../pages/careers/CareerDetails"));
const CareerRoadmapDetail = lazy(() =>
  import("../pages/careers/CareerRoadmapDetail")
);
const TopCompaniesDirectory = lazy(() =>
  import("../pages/careers/TopCompaniesDirectory")
);
const CollegeDetails = lazy(() => import("../pages/colleges/CollegeDetails"));
const Colleges = lazy(() => import("../pages/colleges/Colleges"));
const DepartmentsPage = lazy(() =>
  import("../pages/department/DepartmentPage")
);
const CourseDetails = lazy(() => import("../pages/education/CourseDetails"));
const DegreeCourses = lazy(() => import("../pages/education/DegreeCourse"));
const DegreeCourseDetail = lazy(() =>
  import("../pages/education/DegreeCourseDetail")
);
const DiplomaCourse = lazy(() => import("../pages/education/DiplomaCourse"));
const DiplomaCourseDetails = lazy(() =>
  import("../pages/education/DiplomaCourseDetails")
);
const Education = lazy(() => import("../pages/education/Education"));
const EleventhGroupsPage = lazy(() =>
  import("../pages/eleventhGroup/EleventhGroupsPage")
);
const Exams = lazy(() => import("../pages/exams/Exam"));
const ExamDetails = lazy(() => import("../pages/exams/ExamDetails"));
const MyProfile = lazy(() => import("../pages/profile/MyProfile"));
const NotFound = lazy(() => import("../pages/public/NotFound"));
const Resources = lazy(() => import("../pages/resources/Resources"));

const RouteFallback = () => (
  <div className="max-w-6xl mx-auto px-4 py-12 animate-pulse" aria-busy="true">
    <div className="h-8 w-48 bg-slate-200 rounded-xl mb-6" />
    <div className="h-44 w-full bg-slate-200 rounded-3xl mb-6" />
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="h-32 bg-slate-200 rounded-2xl" />
      <div className="h-32 bg-slate-200 rounded-2xl" />
      <div className="h-32 bg-slate-200 rounded-2xl" />
    </div>
  </div>
);

const AppRoutes = () => {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/complete-profile" element={<CompleteProfile />} />

        {/* Role Dashboards */}
        <Route
          path="/admin-dashboard"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </RoleRoute>
          }
        />
        <Route
          path="/student-dashboard"
          element={
            <RoleRoute allowedRoles={["student"]}>
              <StudentDashboard />
            </RoleRoute>
          }
        />
        <Route
          path="/parent-dashboard"
          element={
            <RoleRoute allowedRoles={["parent"]}>
              <ParentDashboard />
            </RoleRoute>
          }
        />
        <Route
          path="/teacher-dashboard"
          element={
            <RoleRoute allowedRoles={["teacher"]}>
              <TeacherDashboard />
            </RoleRoute>
          }
        />
        <Route
          path="/counselor-dashboard"
          element={
            <RoleRoute allowedRoles={["counselor"]}>
              <CounselorDashboard />
            </RoleRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <MyProfile />
            </ProtectedRoute>
          }
        />

        {/* Post-10th Streams */}
        <Route path="/eleventh-groups" element={<EleventhGroupsPage />} />
        <Route path="/eleventh-groups/:id" element={<EleventhGroupDetail />} />
        <Route
          path="/degrees/category/:categoryName"
          element={<CategoryCoursesDetail />}
        />

        {/* Post-10th Vocational Diplomas */}
        <Route path="/diploma-courses" element={<DiplomaCourse />} />
        <Route
          path="/diploma-courses/:id"
          element={<DiplomaCourseDetails />}
        />

        {/* Degree Courses */}
        <Route path="/education" element={<Education />} />
        <Route
          path="/education/learning-path"
          element={<CourseLearningPath />}
        />
        <Route path="/education/:id" element={<CourseDetails />} />

        {/* Departments */}
        <Route path="/departments" element={<DepartmentsPage />} />
        <Route path="/departments/:slug" element={<DepartmentDetails />} />

        {/* Careers & Roadmaps */}
        <Route path="/careers" element={<Careers />} />
        <Route path="/careers/:id" element={<CareerDetails />} />
        <Route
          path="/careers/roadmap/:careerId"
          element={<CareerRoadmapDetail />}
        />
        <Route path="/roadmap" element={<Roadmap />} />
        <Route path="/roadmap/:id" element={<RoadmapDetails />} />

        <Route path="/degrees" element={<DegreeCourses />} />
        <Route path="/degrees/:id" element={<DegreeCourseDetail />} />
        {/* Colleges */}
        <Route path="/colleges" element={<Colleges />} />
        <Route path="/colleges/:id" element={<CollegeDetails />} />

        {/* Exams */}
        <Route path="/exams" element={<Exams />} />
        <Route path="/exams/:id" element={<ExamDetails />} />

        {/* Resources */}
        <Route path="/resources" element={<Resources />} />
        <Route path="/top-companies" element={<TopCompaniesDirectory />} />
        {/* AI Tools */}
        <Route
          path="/ai-tools"
          element={
            <ProtectedRoute requireProfile>
              <AITools />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-tools/conversation"
          element={
            <ProtectedRoute requireProfile>
              <AIConversation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-tools/recommendation"
          element={
            <ProtectedRoute requireProfile>
              <AIRecommendation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-tools/impact-tracker"
          element={
            <ProtectedRoute requireProfile>
              <AIReplaceTracker />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-tools/support"
          element={
            <ProtectedRoute requireProfile>
              <AISupport />
            </ProtectedRoute>
          }
        />

        {/* Assessments */}
        <Route path="/assessments" element={<Assessments />} />
        <Route path="/assessments/:id" element={<AssessmentDetails />} />
        <Route
          path="/assessments/attempt/:attemptId"
          element={
            <ProtectedRoute requireProfile>
              <TakeAssessment />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assessments/results/:resultId"
          element={
            <ProtectedRoute requireProfile>
              <AssessmentResult />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
