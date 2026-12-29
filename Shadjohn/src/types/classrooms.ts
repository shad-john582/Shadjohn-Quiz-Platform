
export type StudentGroup = "A" | "B" | "unassigned";

export interface Student {
  id: string;
  name: string;
  email: string;
  studentId: string;
  group: StudentGroup;
}

export interface Classroom {
  id: string;
  name: string;
  subject: string;
  description: string;
  inviteCode?: string;
  teacherName?: string;
  teacherEmail?: string;
  dismissedAt?: string;
  createdAt: string;
  students: Student[];
}
