export interface ServerToClientEvents {
    'room:user-joined': (participant: import('./room').RoomParticipant) => void;
    'room:user-left': (userId: string) => void;
    'room:participants': (participants: import('./room').RoomParticipant[]) => void;
    'room:state-update': (update: ParticipantStateUpdate) => void;
    'signal:offer': (payload: SignalPayload<RTCSessionDescriptionInit>) => void;
    'signal:answer': (payload: SignalPayload<RTCSessionDescriptionInit>) => void;
    'signal:ice-candidate': (payload: SignalPayload<RTCIceCandidateInit>) => void;
    'chat:message': (message: import('./message').ChatMessage) => void;
    'file:shared': (file: import('./file').SharedFile) => void;
    'whiteboard:draw': (event: WhiteboardDrawEvent) => void;
    'whiteboard:cursor': (event: WhiteboardCursorEvent) => void;
    'whiteboard:clear': () => void;
    'whiteboard:undo': (userId: string) => void;
    'error': (error: {
        code: string;
        message: string;
    }) => void;
}
export interface ClientToServerEvents {
    'room:join': (payload: {
        roomId: string;
        accessToken: string;
    }) => void;
    'room:leave': () => void;
    'room:state-update': (update: ParticipantStateUpdate) => void;
    'signal:offer': (payload: SignalPayload<RTCSessionDescriptionInit>) => void;
    'signal:answer': (payload: SignalPayload<RTCSessionDescriptionInit>) => void;
    'signal:ice-candidate': (payload: SignalPayload<RTCIceCandidateInit>) => void;
    'chat:send': (payload: {
        roomId: string;
        content: string;
    }) => void;
    'whiteboard:draw': (event: WhiteboardDrawEvent) => void;
    'whiteboard:cursor': (event: WhiteboardCursorEvent) => void;
    'whiteboard:clear': () => void;
    'whiteboard:undo': () => void;
}
export interface SignalPayload<T> {
    fromUserId: string;
    toUserId: string;
    data: T;
}
export interface ParticipantStateUpdate {
    userId: string;
    isAudioMuted?: boolean;
    isVideoOff?: boolean;
    isScreenSharing?: boolean;
    isSpeaking?: boolean;
}
export interface WhiteboardDrawEvent {
    userId: string;
    tool: 'freehand' | 'rectangle' | 'circle' | 'text' | 'eraser';
    points: number[];
    color: string;
    strokeWidth: number;
    id: string;
}
export interface WhiteboardCursorEvent {
    userId: string;
    username: string;
    x: number;
    y: number;
    color: string;
}
//# sourceMappingURL=socket-events.d.ts.map