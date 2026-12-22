import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import AppLayout from "./components/AppLayout";
import Bg from "./components/Bg";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SOverview from "./pages/student/Overview";
import SSubjects from "./pages/student/Subjects";
import STasks from "./pages/student/Tasks";
import SQuizzes from "./pages/student/Quizzes";
import SPlan from "./pages/student/Plan";
import TOverview from "./pages/teacher/Overview";
import TStudents from "./pages/teacher/Students";
import TGrades from "./pages/teacher/Grades";
import TQuizzes from "./pages/teacher/Quizzes";
import TSubjects from "./pages/teacher/Subjects";

const STUDENT_LINKS = [
  { to: "/student", end: true, icon: "⌂", text: "لوحتي" },
  { to: "/student/subjects", icon: "▤", text: "موادي" },
  { to: "/student/tasks", icon: "✓", text: "مهامي" },
  { to: "/student/quizzes", icon: "✎", text: "الاختبارات" },
  { to: "/student/plan", icon: "✦", text: "الخطة الذكية" },
];
const TEACHER_LINKS = [
  { to: "/teacher", end: true, icon: "⌂", text: "نظرة عامة" },
  { to: "/teacher/students", icon: "☺", text: "الطلاب" },
  { to: "/teacher/grades", icon: "▥", text: "الدرجات" },
  { to: "/teacher/quizzes", icon: "✎", text: "الاختبارات" },
  { to: "/teacher/subjects", icon: "▤", text: "المواد" },
];

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Bg />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/student" element={<ProtectedRoute roles={["student"]}><AppLayout links={STUDENT_LINKS} label="طالب" /></ProtectedRoute>}>
            <Route index element={<SOverview />} />
            <Route path="subjects" element={<SSubjects />} />
            <Route path="tasks" element={<STasks />} />
            <Route path="quizzes" element={<SQuizzes />} />
            <Route path="plan" element={<SPlan />} />
          </Route>
          <Route path="/teacher" element={<ProtectedRoute roles={["teacher", "admin"]}><AppLayout links={TEACHER_LINKS} label="معلم" /></ProtectedRoute>}>
            <Route index element={<TOverview />} />
            <Route path="students" element={<TStudents />} />
            <Route path="grades" element={<TGrades />} />
            <Route path="quizzes" element={<TQuizzes />} />
            <Route path="subjects" element={<TSubjects />} />
          </Route>
          <Route path="*" element={<Home />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}