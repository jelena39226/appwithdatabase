"use client";

/**
 * Stanje aplikacije (zadaci, storije, projekat) + akcije koje ga menjaju.
 *
 * Trenutno sve živi u memoriji browsera i kreće od lib/mock-data.ts,
 * pa se posle osvežavanja stranice vraća na početno stanje (zgodno za demo).
 *
 * ZA POVEZIVANJE BAZE: komponente koriste samo `useAppStore()` i akcije ispod.
 * Dovoljno je da svaka akcija pored lokalne promene upiše isto u Supabase,
 * a početno stanje da se učita iz baze umesto iz mock-data.ts.
 */
import { createContext, useContext, useMemo, useReducer, type ReactNode } from "react";
import * as mock from "./mock-data";
import type { Epic, Member, Project, Sprint, Story, Task, TaskStatus } from "./types";

type State = {
  currentUserId: string;
  activeSprintId: string;
  project: Project;
  members: Member[];
  sprints: Sprint[];
  tasks: Task[];
  epics: Epic[];
  stories: Story[];
};

type Action =
  | { type: "moveTask"; taskId: string; status: TaskStatus }
  | { type: "addTask"; task: Omit<Task, "id" | "sprintId" | "status"> }
  | { type: "toggleStoryInSprint"; storyId: string }
  | { type: "reorderStories"; epicId: string; orderedIds: string[] }
  | { type: "updateProject"; project: Partial<Project> };

const initialState: State = {
  currentUserId: mock.CURRENT_USER_ID,
  activeSprintId: mock.ACTIVE_SPRINT_ID,
  project: mock.project,
  members: mock.members,
  sprints: mock.sprints,
  tasks: mock.tasks,
  epics: mock.epics,
  stories: mock.stories,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "moveTask": {
      // Premeštena kartica ide na vrh nove kolone
      const moved = state.tasks.find((t) => t.id === action.taskId);
      if (!moved || moved.status === action.status) return state;
      const rest = state.tasks.filter((t) => t.id !== action.taskId);
      return { ...state, tasks: [{ ...moved, status: action.status }, ...rest] };
    }
    case "addTask": {
      const task: Task = {
        ...action.task,
        id: `t-${Date.now()}`,
        status: "todo",
        sprintId: state.activeSprintId,
      };
      return { ...state, tasks: [task, ...state.tasks] };
    }
    case "toggleStoryInSprint":
      return {
        ...state,
        stories: state.stories.map((s) =>
          s.id === action.storyId
            ? { ...s, sprintId: s.sprintId ? null : state.activeSprintId }
            : s,
        ),
      };
    case "reorderStories":
      return {
        ...state,
        stories: state.stories.map((s) => {
          if (s.epicId !== action.epicId) return s;
          const i = action.orderedIds.indexOf(s.id);
          return i === -1 ? s : { ...s, order: i + 1 };
        }),
      };
    case "updateProject":
      return { ...state, project: { ...state.project, ...action.project } };
    default:
      return state;
  }
}

type Store = State & {
  currentUser: Member;
  activeSprint: Sprint;
  memberById: (id: string) => Member | undefined;
  moveTask: (taskId: string, status: TaskStatus) => void;
  addTask: (task: Omit<Task, "id" | "sprintId" | "status">) => void;
  toggleStoryInSprint: (storyId: string) => void;
  reorderStories: (epicId: string, orderedIds: string[]) => void;
  updateProject: (project: Partial<Project>) => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const store = useMemo<Store>(() => {
    const byId = new Map(state.members.map((m) => [m.id, m]));
    return {
      ...state,
      currentUser: byId.get(state.currentUserId)!,
      activeSprint: state.sprints.find((s) => s.id === state.activeSprintId)!,
      memberById: (id) => byId.get(id),
      moveTask: (taskId, status) => dispatch({ type: "moveTask", taskId, status }),
      addTask: (task) => dispatch({ type: "addTask", task }),
      toggleStoryInSprint: (storyId) => dispatch({ type: "toggleStoryInSprint", storyId }),
      reorderStories: (epicId, orderedIds) => dispatch({ type: "reorderStories", epicId, orderedIds }),
      updateProject: (project) => dispatch({ type: "updateProject", project }),
    };
  }, [state]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useAppStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useAppStore mora biti unutar <StoreProvider>");
  return ctx;
}
