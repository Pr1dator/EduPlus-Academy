import React, { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import api from '../lib/api';

export interface LiveSessionData {
    id: number;
    title: string;
    roomName: string;
    status: string;
    groupId: number;
    trainerId: number;
    scheduledAt: string | null;
    startedAt: string | null;
    endedAt: string | null;
    recordingUrl: string | null;
    createdAt: string;
    group: {
        id: number;
        name: string;
        level: { name: string };
        pack?: { name: string } | null;
        _count?: { students: number };
    };
    trainer: { id: number; fullName: string };
}

interface LiveSessionContextType {
    activeSession: LiveSessionData | null;
    isMinimized: boolean;
    isLiveViewActive: boolean;
    jitsiApi: any | null;
    joinSession: (session: LiveSessionData) => void;
    leaveSession: () => void;
    endSession: () => Promise<void>;
    toggleMinimize: () => void;
    setMinimized: (minimized: boolean) => void;
    setIsLiveViewActive: (active: boolean) => void;
    setJitsiApi: (api: any) => void;
    executeCommand: (command: string, ...args: any[]) => void;
}

const LiveSessionContext = createContext<LiveSessionContextType | undefined>(undefined);

export const LiveSessionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [activeSession, setActiveSession] = useState<LiveSessionData | null>(null);
    const [isMinimized, setMinimized] = useState(false);
    const [isLiveViewActive, setIsLiveViewActive] = useState(false);
    const [jitsiApi, setJitsiApi] = useState<any | null>(null);

    const joinSession = useCallback((session: LiveSessionData) => {
        setActiveSession(session);
        setMinimized(false);
        setIsLiveViewActive(true);
    }, []);

    const leaveSession = useCallback(() => {
        setActiveSession(null);
        setMinimized(false);
        setIsLiveViewActive(false);
        setJitsiApi(null);
    }, []);

    const endSession = useCallback(async () => {
        if (!activeSession) return;
        try {
            await api.patch(`/live/sessions/${activeSession.id}/end`);
            leaveSession();
            // Trigger a refresh for any visible session lists
            window.dispatchEvent(new CustomEvent('eduplus:refresh-sessions'));
        } catch (error) {
            console.error('Failed to end session via context', error);
            leaveSession();
        }
    }, [activeSession, leaveSession]);

    const toggleMinimize = useCallback(() => {
        setMinimized(prev => !prev);
    }, []);

    const executeCommand = useCallback((command: string, ...args: any[]) => {
        if (jitsiApi) {
            jitsiApi.executeCommand(command, ...args);
        }
    }, [jitsiApi]);

    return (
        <LiveSessionContext.Provider value={{
            activeSession,
            isMinimized,
            isLiveViewActive,
            jitsiApi,
            joinSession,
            leaveSession,
            endSession,
            toggleMinimize,
            setMinimized,
            setIsLiveViewActive,
            setJitsiApi,
            executeCommand
        }}>
            {children}
        </LiveSessionContext.Provider>
    );
};

export const useLiveSession = () => {
    const context = useContext(LiveSessionContext);
    if (context === undefined) {
        throw new Error('useLiveSession must be used within a LiveSessionProvider');
    }
    return context;
};
