import type { Classroom, Student } from "../types/classrooms";

const STORAGE_KEY = "quizplatform_classrooms";
const CHANNEL_NAME = "shadjohn_live_classroom";

export const generateInviteCode = (): string => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "SHAD-";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
};

export const broadcastClassroomSync = (payload?: { type: string; id?: string }) => {
  if (typeof BroadcastChannel !== "undefined") {
    try {
      const channel = new BroadcastChannel(CHANNEL_NAME);
      channel.postMessage(payload ?? { type: "sync" });
      channel.close();
    } catch {
      // BroadcastChannel unavailable in this context
    }
  }
};

export const subscribeToClassroomSync = (onSync: () => void): (() => void) => {
  const handleStorage = (event: StorageEvent) => {
    if (
      !event.key ||
      event.key === STORAGE_KEY ||
      event.key === "quizplatform_competitions"
    ) {
      onSync();
    }
  };

  window.addEventListener("storage", handleStorage);

  let channel: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== "undefined") {
    try {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = () => onSync();
    } catch {
      channel = null;
    }
  }

  return () => {
    window.removeEventListener("storage", handleStorage);
    if (channel) {
      channel.close();
    }
  };
};

export const getClassrooms = (): Classroom[] => {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) return [];

  try {
    const parsed = JSON.parse(saved) as Classroom[];
    let migrated = false;
    const normalized = parsed.map((classroom) => {
      if (!classroom.inviteCode) {
        migrated = true;
        return {
          ...classroom,
          inviteCode: generateInviteCode(),
        };
      }
      return classroom;
    });

    if (migrated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    }

    return normalized;
  } catch {
    return [];
  }
};

export const saveClassrooms = (classrooms: Classroom[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(classrooms));
  broadcastClassroomSync({ type: "classrooms_updated" });
};

export const addClassroom = (classroom: Classroom): void => {
  const classrooms = getClassrooms();
  const withCode: Classroom = {
    ...classroom,
    inviteCode: classroom.inviteCode || generateInviteCode(),
  };
  classrooms.push(withCode);
  saveClassrooms(classrooms);
};

export const findClassroomByInviteCode = (code: string): Classroom | undefined => {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return undefined;
  return getClassrooms().find(
    (classroom) =>
      classroom.inviteCode?.toUpperCase() === normalized ||
      classroom.id.toUpperCase() === normalized
  );
};

export const findStudentInClassroom = (
  classroom: Classroom,
  email?: string,
  name?: string
): Student | undefined => {
  const normalizedEmail = email?.trim().toLowerCase();
  const normalizedName = name?.trim().toLowerCase();

  return classroom.students.find((student) => {
    if (normalizedEmail && student.email.trim().toLowerCase() === normalizedEmail) {
      return true;
    }
    if (normalizedName && student.name.trim().toLowerCase() === normalizedName) {
      return true;
    }
    return false;
  });
};

export const addStudentToClassroom = (
  classroomId: string,
  student: Student
): void => {
  const classrooms = getClassrooms();

  const updated = classrooms.map((classroom) =>
    classroom.id === classroomId
      ? {
          ...classroom,
          students: [...classroom.students, student],
        }
      : classroom
  );

  saveClassrooms(updated);
};

export const updateStudentGroup = (
  classroomId: string,
  studentId: string,
  group: Student["group"]
): void => {
  const classrooms = getClassrooms();

  const updated = classrooms.map((classroom) =>
    classroom.id === classroomId
      ? {
          ...classroom,
          students: classroom.students.map((student) =>
            student.id === studentId ? { ...student, group } : student
          ),
        }
      : classroom
  );

  saveClassrooms(updated);
};

export const dismissClassroomSession = (classroomId: string): void => {
  const classrooms = getClassrooms();
  const updated = classrooms.map((classroom) =>
    classroom.id === classroomId
      ? { ...classroom, dismissedAt: new Date().toISOString() }
      : classroom
  );
  saveClassrooms(updated);
};

export const reopenClassroomSession = (classroomId: string): void => {
  const classrooms = getClassrooms();
  const updated = classrooms.map((classroom) =>
    classroom.id === classroomId
      ? { ...classroom, dismissedAt: undefined }
      : classroom
  );
  saveClassrooms(updated);
};
