
import {
  Users,
  BookOpen,
  ClipboardList,
  Trophy,
  Plus,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayouts";
import { getClassrooms } from "../utils/classroomStorage";
import { getCompetitions } from "../utils/competitionStorage";

const TeacherDashboard = () => {
  const classrooms = getClassrooms();
  const competitions = getCompetitions();

  const totalStudents = classrooms.reduce(
    (sum, classroom) => sum + classroom.students.length,
    0
  );
  const totalQuestions = competitions.reduce(
    (sum, competition) => sum + competition.questions.length,
    0
  );

  const statistics = [
    {
      title: "Total Students",
      value: String(totalStudents),
      icon: <Users size={24} />,
      color: "blue",
    },
    {
      title: "Active Classrooms",
      value: String(classrooms.length),
      icon: <BookOpen size={24} />,
      color: "purple",
    },
    {
      title: "Competitions Created",
      value: String(competitions.length),
      icon: <ClipboardList size={24} />,
      color: "orange",
    },
    {
      title: "Competition Questions",
      value: String(totalQuestions),
      icon: <Trophy size={24} />,
      color: "green",
    },
  ];

  return (
    <DashboardLayout title="Teacher Dashboard" role="teacher">

      <div className="dashboard-welcome">
        <div>
          <h2>Welcome to Your Teaching Space!</h2>
          <p>Manage your students and create engaging assessments.</p>
        </div>

        <Link to="/classroom" className="primary-btn">
          <Plus size={18} /> Create Classroom
        </Link>
      </div>

      <div className="statistics-grid">

        {statistics.map((stat) => (
          <div className="stat-card" key={stat.title}>

            <div className={`stat-icon ${stat.color}`}>
              {stat.icon}
            </div>

            <p>{stat.title}</p>
            <h2>{stat.value}</h2>

          </div>
        ))}

      </div>

      <div className="dashboard-section-heading">
        <h2>Classroom Management</h2>
        <Link to="/classroom">View All <ArrowRight size={16} /></Link>
      </div>

      <div className="learning-grid">
        {classrooms.length === 0 ? (
          <div className="learning-card">
            <span className="course-category">GET STARTED</span>
            <h3>No Classrooms Yet</h3>
            <p>Create your first classroom to add students and organize Group A & B competitions.</p>
            <Link to="/classroom">Create Classroom <ArrowRight size={16} /></Link>
          </div>
        ) : (
          classrooms.slice(0, 3).map((classroom, index) => (
            <div className="learning-card" key={classroom.id}>
              <span className="course-category">
                CLASSROOM {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{classroom.name}</h3>
              <p>
                {classroom.students.length}{" "}
                {classroom.students.length === 1 ? "student" : "students"}{" "}
                enrolled in {classroom.subject}.
              </p>
              <Link to={`/classroom/${classroom.id}`}>
                Manage Classroom <ArrowRight size={16} />
              </Link>
            </div>
          ))
        )}
      </div>

      <div className="dashboard-footer-actions">
        <Link to="/teacher-questions" className="primary-btn">
          Manage Question Bank
        </Link>
        <Link to="/materials" className="secondary-action-btn">
          Upload Learning Materials
        </Link>
        <Link to="/teacher-results" className="secondary-action-btn">
          Assignments & Group Reports
        </Link>
      </div>

    </DashboardLayout>
  );
};

export default TeacherDashboard;