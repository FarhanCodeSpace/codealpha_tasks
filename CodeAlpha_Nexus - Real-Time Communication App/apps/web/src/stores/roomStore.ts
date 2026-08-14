import { create } from 'zustand';
import type { Room, RoomParticipant, ChatMessage, SharedFile } from '@nexus/shared-types';

interface RoomState {
  currentRoom: Room | null;
  participants: RoomParticipant[];
  messages: ChatMessage[];
  files: SharedFile[];
  pinnedUserId: string | null;
  isChatOpen: boolean;
  isParticipantsOpen: boolean;
  isFilesOpen: boolean;

  setRoom: (room: Room | null) => void;
  setParticipants: (participants: RoomParticipant[]) => void;
  addParticipant: (participant: RoomParticipant) => void;
  removeParticipant: (userId: string) => void;
  updateParticipant: (update: Partial<RoomParticipant> & { userId: string }) => void;
  addMessage: (message: ChatMessage) => void;
  setFiles: (files: SharedFile[]) => void;
  addFile: (file: SharedFile) => void;
  setPinnedUser: (userId: string | null) => void;
  toggleChat: () => void;
  toggleParticipants: () => void;
  toggleFiles: () => void;
  reset: () => void;
}

const initialState = {
  currentRoom: null,
  participants: [],
  messages: [],
  files: [],
  pinnedUserId: null,
  isChatOpen: false,
  isParticipantsOpen: true,
  isFilesOpen: false,
};

export const useRoomStore = create<RoomState>()((set) => ({
  ...initialState,

  setRoom: (room) => set({ currentRoom: room }),

  setParticipants: (participants) => set({ participants }),

  addParticipant: (participant) =>
    set((state) => ({
      participants: state.participants.some((p) => p.userId === participant.userId)
        ? state.participants
        : [...state.participants, participant],
    })),

  removeParticipant: (userId) =>
    set((state) => ({
      participants: state.participants.filter((p) => p.userId !== userId),
      pinnedUserId: state.pinnedUserId === userId ? null : state.pinnedUserId,
    })),

  updateParticipant: (update) =>
    set((state) => ({
      participants: state.participants.map((p) =>
        p.userId === update.userId ? { ...p, ...update } : p
      ),
    })),

  addMessage: (message) =>
    set((state) => ({
      messages: state.messages.some((m) => m.id === message.id)
        ? state.messages
        : [...state.messages, message].slice(-200),
    })),

  setFiles: (files) => set({ files }),

  addFile: (file) =>
    set((state) => ({
      files: state.files.some((f) => f.id === file.id)
        ? state.files
        : [file, ...state.files],
    })),

  setPinnedUser: (userId) => set({ pinnedUserId: userId }),

  toggleChat: () => set((state) => ({ isChatOpen: !state.isChatOpen })),
  toggleParticipants: () =>
    set((state) => ({ isParticipantsOpen: !state.isParticipantsOpen })),
  toggleFiles: () => set((state) => ({ isFilesOpen: !state.isFilesOpen })),

  reset: () => set(initialState),
}));
