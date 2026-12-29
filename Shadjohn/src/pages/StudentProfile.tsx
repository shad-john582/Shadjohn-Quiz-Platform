import { useState, type FormEvent } from "react";
import { Award, CheckCircle, Save, User } from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayouts";
import { useAuth } from "../context/Authcontext";
import { getQuizHistory } from "../utils/quizHistory";
import { getCompletedMaterialIds } from "../utils/platformData";

const StudentProfile = () => {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [gradeLevel, setGradeLevel] = useState(user?.gradeLevel ?? "SS2");
  const [learningGoal, setLearningGoal] = useState(
    user?.learningGoal ?? "Master core concepts and score 80%+"
  );
  const [bio, setBio] = useState(user?.bio ?? "");
  const [savedNotice, setSavedNotice] = useState(false);

  const history = getQuizHistory();
  const completedMaterials = getCompletedMaterialIds();

  const bestScore =
    history.length > 0 ? Math.max(...history.map((a) => a.percentage)) : 0;

  const badges = [
    {
      title: "First Quiz Completed",
      unlocked: history.length >= 1,
    },
    {
      title: "High Achiever (80%+)",
      unlocked: bestScore >= 80,
    },
    {
      title: "Consistent Learner (3+ Quizzes)",
      unlocked: history.length >= 3,
    },
    {
      title: "Study Explorer (1+ Material Read)",
      unlocked: completedMaterials.length >= 1,
    },
  ];

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateProfile({
      name: name.trim() || user?.name,
      gradeLevel: gradeLevel.trim(),
      learningGoal: learningGoal.trim(),
      bio: bio.trim(),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <DashboardLayout title="Student Profile & Capabilities" role="student">
      <div className="profile-grid">
        <form className="classroom-form" onSubmit={handleSave}>
          <h2>
            <User size={20} /> Personal Learning Profile
          </h2>

          <label>Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Email</label>
          <input type="email" value={user?.email ?? ""} disabled />

          <label>Grade / Track</label>
          <input
            type="text"
            value={gradeLevel}
            onChange={(e) => setGradeLevel(e.target.value)}
            placeholder="e.g. SS2 Science"
          />

          <label>Learning Goal</label>
          <input
            type="text"
            value={learningGoal}
            onChange={(e) => setLearningGoal(e.target.value)}
          />

          <label>About Me</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share your favorite subjects or goals..."
          />

          <button type="submit" className="primary-btn">
            <Save size={16} /> Save Profile
          </button>

          {savedNotice && (
            <p className="save-success-text">
              <CheckCircle size={15} /> Profile updated!
            </p>
          )}
        </form>

        <div className="content-card">
          <h2 style={{ color: "#172554", marginBottom: "16px" }}>
            <Award size={20} /> Earned Capabilities & Badges
          </h2>

          <div className="badges-list">
            {badges.map((badge) => (
              <div
                key={badge.title}
                className={`badge-item ${badge.unlocked ? "unlocked" : "locked"}`}
              >
                <CheckCircle size={18} />
                <div>
                  <strong>{badge.title}</strong>
                  <span>{badge.unlocked ? "Unlocked" : "Keep practicing"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentProfile;
