import { useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Play, Radio, RotateCcw, Sparkles } from "lucide-react";

import type {
  Competition,
  CompetitionQuestion,
} from "../types/competition";

import { getClassrooms } from "../utils/classroomStorage";
import {
  addCompetition,
  getCompetitions,
  startCompetitionCountdown,
  updateCompetition,
} from "../utils/competitionStorage";
import { getQuestionsForQuiz } from "../utils/platformData";
import { useToast } from "../context/ToastContext";

const createId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : Date.now().toString();

const createEmptyQuestion = (): CompetitionQuestion => ({
  id: createId(),
  question: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
  explanation: "",
});

function ClassroomCompetition() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const classroom =
    getClassrooms().find((item) => item.id === id) ?? null;

  const [allCompetitions, setAllCompetitions] =
    useState<Competition[]>(getCompetitions);
  const competitions = allCompetitions.filter(
    (competition) => competition.classroomId === id
  );

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState(classroom?.subject ?? "");
  const [durationMinutes, setDurationMinutes] = useState(15);

  const [questions, setQuestions] = useState<CompetitionQuestion[]>([
    createEmptyQuestion(),
  ]);

  const groupA =
    classroom?.students.filter((student) => student.group === "A") ?? [];

  const groupB =
    classroom?.students.filter((student) => student.group === "B") ?? [];

  const updateQuestion = (questionIndex: number, value: string) => {
    setQuestions((previousQuestions) =>
      previousQuestions.map((question, index) =>
        index === questionIndex ? { ...question, question: value } : question
      )
    );
  };

  const updateOption = (
    questionIndex: number,
    optionIndex: number,
    value: string
  ) => {
    setQuestions((previousQuestions) =>
      previousQuestions.map((question, index) => {
        if (index !== questionIndex) return question;
        const updatedOptions = [...question.options];
        updatedOptions[optionIndex] = value;
        return { ...question, options: updatedOptions };
      })
    );
  };

  const updateCorrectAnswer = (questionIndex: number, value: number) => {
    setQuestions((previousQuestions) =>
      previousQuestions.map((question, index) =>
        index === questionIndex
          ? { ...question, correctAnswer: value }
          : question
      )
    );
  };

  const updateExplanation = (questionIndex: number, value: string) => {
    setQuestions((previousQuestions) =>
      previousQuestions.map((question, index) =>
        index === questionIndex
          ? { ...question, explanation: value }
          : question
      )
    );
  };

  const addQuestion = () => {
    setQuestions((previousQuestions) => [
      ...previousQuestions,
      createEmptyQuestion(),
    ]);
  };

  const handleLoadFromBank = () => {
    const bankSample = getQuestionsForQuiz(
      subject || classroom?.subject || "Mathematics",
      "beginner",
      5,
      true
    );
    if (bankSample.length === 0) {
      showToast("No matching bank questions", {
        description: "Try entering questions manually below.",
        variant: "info",
      });
      return;
    }

    setQuestions(
      bankSample.map((q) => ({
        id: createId(),
        question: q.question,
        options: [...q.options],
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      }))
    );
    showToast("Loaded sample questions", {
      description: `Added ${bankSample.length} questions from the ${subject || classroom?.subject} bank.`,
      variant: "success",
    });
  };

  const removeQuestion = (questionIndex: number) => {
    if (questions.length === 1) {
      showToast("Minimum one question", {
        description: "A competition must have at least one question.",
        variant: "warning",
      });
      return;
    }

    setQuestions((previousQuestions) =>
      previousQuestions.filter((_, index) => index !== questionIndex)
    );
  };

  const handleCreateCompetition = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!classroom) {
      showToast("Classroom not found", { variant: "error" });
      return;
    }

    if (groupA.length === 0 || groupB.length === 0) {
      showToast("Both groups need members", {
        description: "Assign at least one student to Group A and Group B first.",
        variant: "warning",
      });
      return;
    }

    const questionsAreValid = questions.every(
      (question) =>
        question.question.trim() !== "" &&
        question.options.every((option) => option.trim() !== "") &&
        question.explanation.trim() !== ""
    );

    if (!questionsAreValid) {
      showToast("Incomplete questions", {
        description:
          "Please complete every question, all four options, and each explanation.",
        variant: "warning",
      });
      return;
    }

    const participants = classroom.students
      .filter((student) => student.group === "A" || student.group === "B")
      .map((student) => ({
        studentId: student.id,
        name: student.name,
        email: student.email,
        group: student.group,
      }));

    const newCompetition: Competition = {
      id: createId(),
      classroomId: classroom.id,
      title: title.trim(),
      subject: subject.trim(),
      durationMinutes,
      questions,
      participants,
      createdAt: new Date().toISOString(),
      status: "upcoming",
      submissions: {},
      declaredWinner: null,
    };

    addCompetition(newCompetition);

    setAllCompetitions((previousCompetitions) => [
      ...previousCompetitions,
      newCompetition,
    ]);

    setTitle("");
    setSubject(classroom.subject);
    setDurationMinutes(15);
    setQuestions([createEmptyQuestion()]);

    showToast("Competition created", {
      description:
        "You can launch this local/same-browser session on the Classroom Wall.",
      variant: "success",
    });
  };

  const handleStartAndOpenWall = (competitionId: string) => {
    startCompetitionCountdown(competitionId, 5);
    setAllCompetitions(getCompetitions());
    navigate(`/classroom-wall/${classroom?.id}?competition=${competitionId}`);
  };

  const handleResetCompetition = (competition: Competition) => {
    updateCompetition({
      ...competition,
      status: "upcoming",
      countdownEndsAt: undefined,
      startedAt: undefined,
      completedAt: undefined,
      submissions: {},
      groupProgress: undefined,
      declaredWinner: null,
      declaredAt: undefined,
    });
    setAllCompetitions(getCompetitions());
    showToast("Competition reset", {
      description: "Ready to run again on the Classroom Wall.",
      variant: "info",
    });
  };

  if (!classroom) {
    return (
      <div className="page-container">
        <h2>Classroom not found.</h2>
        <button
          type="button"
          className="primary-btn"
          onClick={() => navigate("/classroom")}
        >
          Back to Classrooms
        </button>
      </div>
    );
  }

  return (
    <div className="page-container competition-page">
      <div className="competition-top-actions">
        <button
          type="button"
          className="back-btn"
          onClick={() => navigate(`/classroom/${classroom.id}`)}
        >
          ← Back to Classroom
        </button>

        <button
          type="button"
          className="primary-btn"
          onClick={() => navigate(`/classroom-wall/${classroom.id}`)}
        >
          <Radio size={18} />
          Open Classroom Wall
        </button>
      </div>

      <div className="competition-header">
        <h1>Classroom Group Competitions (Prototype)</h1>
        <p>
          {classroom.name} — {classroom.subject} • Runs as a local single-device
          / same-browser session between Group A and Group B.
        </p>
      </div>

      <div className="competition-groups">
        <div className="competition-group group-a">
          <h3>Group A</h3>
          <p>{groupA.length} students</p>
        </div>

        <div className="competition-group group-b">
          <h3>Group B</h3>
          <p>{groupB.length} students</p>
        </div>
      </div>

      <section className="competition-form-section">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2>Create a New Competition</h2>
            <p>
              Set up an optional competition using students in Group A and Group
              B.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadFromBank}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300"
          >
            <Sparkles size={14} /> Pre-fill from Question Bank
          </button>
        </div>

        <form onSubmit={handleCreateCompetition}>
          <div className="form-group">
            <label>Competition Title</label>

            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Example: Mathematics Challenge"
              required
            />
          </div>

          <div className="form-group">
            <label>Subject</label>

            <input
              type="text"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="Example: Mathematics"
              required
            />
          </div>

          <div className="form-group">
            <label>Time Limit (Minutes)</label>

            <input
              type="number"
              min="1"
              value={durationMinutes}
              onChange={(event) =>
                setDurationMinutes(Number(event.target.value))
              }
              required
            />
          </div>

          <div className="competition-questions">
            <h2>Competition Questions</h2>

            {questions.map((question, questionIndex) => (
              <div className="competition-question-card" key={question.id}>
                <div className="question-heading">
                  <h3>Question {questionIndex + 1}</h3>

                  <button
                    type="button"
                    className="remove-question-btn"
                    onClick={() => removeQuestion(questionIndex)}
                  >
                    Remove
                  </button>
                </div>

                <div className="form-group">
                  <label>Question</label>

                  <textarea
                    value={question.question}
                    onChange={(event) =>
                      updateQuestion(questionIndex, event.target.value)
                    }
                    placeholder="Enter your question"
                    required
                  />
                </div>

                <h4>Answer Options</h4>

                {question.options.map((option, optionIndex) => (
                  <div className="form-group" key={optionIndex}>
                    <label>
                      Option {String.fromCharCode(65 + optionIndex)}
                    </label>

                    <input
                      type="text"
                      value={option}
                      onChange={(event) =>
                        updateOption(
                          questionIndex,
                          optionIndex,
                          event.target.value
                        )
                      }
                      placeholder={`Enter option ${optionIndex + 1}`}
                      required
                    />
                  </div>
                ))}

                <div className="form-group">
                  <label>Correct Answer</label>

                  <select
                    value={question.correctAnswer}
                    onChange={(event) =>
                      updateCorrectAnswer(
                        questionIndex,
                        Number(event.target.value)
                      )
                    }
                  >
                    <option value={0}>Option A</option>
                    <option value={1}>Option B</option>
                    <option value={2}>Option C</option>
                    <option value={3}>Option D</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Answer Explanation</label>

                  <textarea
                    value={question.explanation}
                    onChange={(event) =>
                      updateExplanation(questionIndex, event.target.value)
                    }
                    placeholder="Explain why this answer is correct"
                    required
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              className="add-question-btn"
              onClick={addQuestion}
            >
              + Add Another Question
            </button>
          </div>

          <button type="submit" className="create-competition-btn">
            Create Competition
          </button>
        </form>
      </section>

      <section className="saved-competitions">
        <h2>Saved Competitions</h2>

        {competitions.length === 0 ? (
          <p>No competitions have been created for this classroom yet.</p>
        ) : (
          competitions.map((competition) => (
            <div className="saved-competition-card" key={competition.id}>
              <div>
                <h3>{competition.title}</h3>
                <p>Subject: {competition.subject}</p>
                <p>Questions: {competition.questions.length}</p>
                <p>Duration: {competition.durationMinutes} minutes</p>
                <p>
                  Group A:{" "}
                  {
                    competition.participants.filter((s) => s.group === "A")
                      .length
                  }{" "}
                  students • Group B:{" "}
                  {
                    competition.participants.filter((s) => s.group === "B")
                      .length
                  }{" "}
                  students
                </p>
                <span className="competition-status">
                  Status: {competition.status}
                  {competition.declaredWinner
                    ? ` (Winner: ${
                        competition.declaredWinner === "Tie"
                          ? "Tie"
                          : `Group ${competition.declaredWinner}`
                      })`
                    : ""}
                </span>
              </div>

              <div className="saved-competition-actions">
                {competition.status === "upcoming" && (
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => handleStartAndOpenWall(competition.id)}
                  >
                    <Play size={16} /> Start Quiz (5s Countdown)
                  </button>
                )}

                <button
                  type="button"
                  className="results-btn secondary"
                  onClick={() =>
                    navigate(
                      `/classroom-wall/${classroom.id}?competition=${competition.id}`
                    )
                  }
                >
                  <Radio size={16} /> Open Wall
                </button>

                {competition.status !== "upcoming" && (
                  <button
                    type="button"
                    className="results-btn secondary"
                    onClick={() => handleResetCompetition(competition)}
                  >
                    <RotateCcw size={16} /> Reset
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default ClassroomCompetition;
