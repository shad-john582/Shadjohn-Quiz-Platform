import { useState, type FormEvent } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ShieldCheck,
  Users,
  Settings,
  BookOpen,
  UserPlus,
  Trash2,
  CheckCircle,
} from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayouts";
import { useAuth } from "../context/Authcontext";
import type { userRole, UserStatus } from "../types/user";
import { getClassrooms } from "../utils/classroomStorage";
import { getCompetitions } from "../utils/competitionStorage";
import { getQuizHistory } from "../utils/quizHistory";
import {
  getLearningMaterials,
  getManagedUsers,
  getPlatformSettings,
  getQuestionBank,
  saveManagedUsers,
  savePlatformSettings,
  type ManagedUserRecord,
  type PlatformSettings,
} from "../utils/platformData";

const createId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : Date.now().toString();

const AdminDashboard = () => {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "settings">(
    "overview"
  );

  const [users, setUsers] = useState<ManagedUserRecord[]>(getManagedUsers);
  const [settings, setSettings] = useState<PlatformSettings>(getPlatformSettings);
  const [savedMsg, setSavedMsg] = useState("");

  // New user form
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<userRole>("student");

  const classrooms = getClassrooms();
  const competitions = getCompetitions();
  const attempts = getQuizHistory();
  const questions = getQuestionBank();
  const materials = getLearningMaterials();

  const roleChartData = [
    {
      role: "Students",
      count: users.filter((u) => u.role === "student").length,
    },
    {
      role: "Teachers",
      count: users.filter((u) => u.role === "teacher").length,
    },
    {
      role: "Admins",
      count: users.filter((u) => u.role === "admin").length,
    },
  ];

  const handleAddUser = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    const record: ManagedUserRecord = {
      id: createId(),
      name: newName.trim(),
      email: newEmail.trim(),
      role: newRole,
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [record, ...users];
    saveManagedUsers(updated);
    setUsers(updated);
    setNewName("");
    setNewEmail("");
  };

  const handleRoleChange = (userId: string, role: userRole) => {
    const updated = users.map((u) =>
      u.id === userId
        ? { ...u, role, updatedAt: new Date().toISOString() }
        : u
    );
    saveManagedUsers(updated);
    setUsers(updated);
  };

  const handleStatusToggle = (userId: string, current: UserStatus) => {
    const nextStatus: UserStatus =
      current === "active" ? "suspended" : "active";
    const updated = users.map((u) =>
      u.id === userId
        ? { ...u, status: nextStatus, updatedAt: new Date().toISOString() }
        : u
    );
    saveManagedUsers(updated);
    setUsers(updated);
  };

  const handleDeleteUser = (userId: string) => {
    const updated = users.filter((u) => u.id !== userId);
    saveManagedUsers(updated);
    setUsers(updated);
  };

  const handleSaveSettings = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    savePlatformSettings(settings);
    setSavedMsg("Platform settings saved!");
    window.setTimeout(() => setSavedMsg(""), 2500);
  };

  return (
    <DashboardLayout title="Platform Administration" role="admin">
      <div className="dashboard-welcome">
        <div>
          <h2>Admin Control Center</h2>
          <p>
            Manage users, roles, access status, and global platform behavior.
          </p>
        </div>

        <div className="admin-tab-bar">
          <button
            type="button"
            className={activeTab === "overview" ? "primary-btn" : "secondary-action-btn"}
            onClick={() => setActiveTab("overview")}
          >
            <ShieldCheck size={16} /> Overview
          </button>
          <button
            type="button"
            className={activeTab === "users" ? "primary-btn" : "secondary-action-btn"}
            onClick={() => setActiveTab("users")}
          >
            <Users size={16} /> Users & Roles
          </button>
          <button
            type="button"
            className={activeTab === "settings" ? "primary-btn" : "secondary-action-btn"}
            onClick={() => setActiveTab("settings")}
          >
            <Settings size={16} /> Settings
          </button>
        </div>
      </div>

      {activeTab === "overview" && (
        <>
          <div className="statistics-grid">
            <div className="stat-card">
              <div className="stat-icon blue">
                <Users size={24} />
              </div>
              <p>Registered Users</p>
              <h2>{users.length}</h2>
            </div>

            <div className="stat-card">
              <div className="stat-icon purple">
                <BookOpen size={24} />
              </div>
              <p>Classrooms / Competitions</p>
              <h2>
                {classrooms.length} / {competitions.length}
              </h2>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">
                <ShieldCheck size={24} />
              </div>
              <p>Question Bank / Materials</p>
              <h2>
                {questions.length} / {materials.length}
              </h2>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange">
                <CheckCircle size={24} />
              </div>
              <p>Student Quiz Attempts</p>
              <h2>{attempts.length}</h2>
            </div>
          </div>

          <div className="content-card">
            <h3 className="card-section-title">Users by Role</h3>
            <div style={{ width: "100%", height: 260, marginTop: "14px" }}>
              <ResponsiveContainer>
                <BarChart data={roleChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="role" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {activeTab === "users" && (
        <div className="admin-users-section">
          <form
            className="classroom-form"
            style={{ maxWidth: "100%", marginBottom: "28px" }}
            onSubmit={handleAddUser}
          >
            <h2>
              <UserPlus size={20} /> Add User Account
            </h2>

            <div className="form-grid-two">
              <div>
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter full name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label>Email</label>
                <input
                  type="email"
                  placeholder="Enter email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label>Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as userRole)}
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <button type="submit" className="primary-btn">
              Create User
            </button>
          </form>

          <div className="content-card">
            <h3 className="card-section-title">
              User & Role Access Management ({users.length})
            </h3>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((record) => {
                    const isSelf =
                      record.email.toLowerCase() ===
                      currentUser?.email.toLowerCase();
                    return (
                      <tr key={record.id}>
                        <td>
                          {record.name} {isSelf && "(You)"}
                        </td>
                        <td>{record.email}</td>
                        <td>
                          <select
                            value={record.role}
                            disabled={isSelf}
                            onChange={(e) =>
                              handleRoleChange(
                                record.id,
                                e.target.value as userRole
                              )
                            }
                          >
                            <option value="student">student</option>
                            <option value="teacher">teacher</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td>
                          <span
                            className={`status-badge ${
                              record.status === "suspended"
                                ? "suspended"
                                : "active"
                            }`}
                          >
                            {record.status}
                          </span>
                        </td>
                        <td className="admin-actions-cell">
                          <button
                            type="button"
                            className="results-btn secondary"
                            disabled={isSelf}
                            onClick={() =>
                              handleStatusToggle(record.id, record.status)
                            }
                          >
                            {record.status === "active" ? "Suspend" : "Activate"}
                          </button>

                          <button
                            type="button"
                            className="remove-question-btn"
                            disabled={isSelf}
                            onClick={() => handleDeleteUser(record.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "settings" && (
        <form
          className="classroom-form"
          style={{ maxWidth: "700px" }}
          onSubmit={handleSaveSettings}
        >
          <h2>
            <Settings size={20} /> Platform Settings
          </h2>

          <label>Platform Display Name</label>
          <input
            type="text"
            value={settings.platformName}
            onChange={(e) =>
              setSettings({ ...settings, platformName: e.target.value })
            }
            required
          />

          <div className="form-grid-two">
            <div>
              <label>Pass Score Threshold (%)</label>
              <input
                type="number"
                min={10}
                max={100}
                value={settings.passThreshold}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    passThreshold: Number(e.target.value),
                  })
                }
              />
            </div>

            <div>
              <label>Default Quiz Duration (Minutes)</label>
              <input
                type="number"
                min={1}
                max={120}
                value={settings.defaultQuizMinutes}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    defaultQuizMinutes: Number(e.target.value),
                  })
                }
              />
            </div>
          </div>

          <label>Announcement Banner (optional)</label>
          <input
            type="text"
            placeholder="e.g. Friday Science Competition starts at 4:00 PM!"
            value={settings.announcementBanner}
            onChange={(e) =>
              setSettings({ ...settings, announcementBanner: e.target.value })
            }
          />

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={settings.allowRegistration}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  allowRegistration: e.target.checked,
                })
              }
            />
            Allow new user registration on Sign Up page
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={settings.enableCompetitions}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  enableCompetitions: e.target.checked,
                })
              }
            />
            Enable live Classroom Group Competitions
          </label>

          <button type="submit" className="primary-btn">
            Save Platform Settings
          </button>

          {savedMsg && (
            <p className="save-success-text">
              <CheckCircle size={15} /> {savedMsg}
            </p>
          )}
        </form>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
