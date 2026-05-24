import { create } from 'zustand';
import { devtools, persist, createJSONStorage } from 'zustand/middleware';
import { Widget, SavedLayout, SavedQuery, WorkspaceFilters } from '../data/types';

export interface Workspace {
  id: string;
  name: string;
  createdAt: string;
  lastModified: string;
  filters: WorkspaceFilters;
}

export interface WorkspaceState {
  currentWorkspaceId: string | null;
  workspaces: Workspace[];
  savedQueries: SavedQuery[];
  savedReportLayouts: SavedLayout[];
}

export interface WorkspaceStore extends WorkspaceState {
  setCurrentWorkspaceId: (id: string | null) => void;
  createWorkspace: (name: string) => void;
  updateWorkspace: (id: string, data: Partial<Workspace>) => void;
  deleteWorkspace: (id: string) => void;
  addSavedQuery: (query: SavedQuery) => void;
  removeSavedQuery: (id: string) => void;
  saveLayout: (config: { widgets: Widget[]; layout: LayoutItem[]; name?: string }) => void;
  removeLayout: (id: string) => void;
  resetToDefaults: () => void;
}

interface LayoutItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
}

export const useWorkspaceStore = create<WorkspaceStore>()(
  devtools(
    persist(
      (set) => ({
        // State
        currentWorkspaceId: null,
        workspaces: [],
        savedQueries: [],
        savedReportLayouts: [],

        // Actions
        setCurrentWorkspaceId: (id) => set({ currentWorkspaceId: id }),
        createWorkspace: (name) =>
          set((state) => ({
            workspaces: [
              ...state.workspaces,
              {
                id: `ws_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
                name,
                createdAt: new Date().toISOString(),
                lastModified: new Date().toISOString(),
                filters: {},
              },
            ],
          })),
        updateWorkspace: (id, data) =>
          set((state) => ({
            workspaces: state.workspaces.map((ws) =>
              ws.id === id ? { ...ws, ...data, lastModified: new Date().toISOString() } : ws
            ),
          })),
        deleteWorkspace: (id) =>
          set((state) => ({
            workspaces: state.workspaces.filter((ws) => ws.id !== id),
            savedQueries: state.savedQueries.filter((q) => q.workspaceId !== id),
          })),
        addSavedQuery: (query) =>
          set((state) => ({
            savedQueries: [...state.savedQueries, query],
          })),
        removeSavedQuery: (id) =>
          set((state) => ({
            savedQueries: state.savedQueries.filter((q) => q.id !== id),
          })),
        saveLayout: (config) =>
          set((state) => ({
            savedReportLayouts: [
              ...state.savedReportLayouts,
              {
                id: `layout_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
                name: config.name || `Layout ${state.savedReportLayouts.length + 1}`,
                widgets: config.widgets,
                layout: config.layout,
                createdAt: new Date().toISOString(),
              },
            ],
          })),
        removeLayout: (id) =>
          set((state) => ({
            savedReportLayouts: state.savedReportLayouts.filter((l) => l.id !== id),
          })),
        resetToDefaults: () =>
          set({
            currentWorkspaceId: null,
            workspaces: [],
            savedQueries: [],
            savedReportLayouts: [],
          }),
        }),
        {
          name: 'india-analytics-workspace-store',
          storage: createJSONStorage(() => localStorage),
        }
      ),
      {
        name: 'workspace-store',
      }
    )
  );