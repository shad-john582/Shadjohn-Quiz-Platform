export type userRole = "admin" | "teacher" | "student";

export type UserStatus = "active" | "suspended";

export interface User {
  id: string;
  name: string;
  email: string;
  role: userRole;
  status?: UserStatus;
  bio?: string;
  gradeLevel?: string;
  learningGoal?: string;
  createdAt: Date;
  updatedAt: Date;
}