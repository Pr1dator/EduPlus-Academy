import React, { useRef } from 'react';
import { JitsiMeeting } from '@jitsi/react-sdk';

interface JitsiRoomProps {
    roomName: string;
    userName: string;
    isTrainer?: boolean;
    onLeave?: () => void;
    height?: string;
    onApiReady?: (api: any) => void;
}

const TRAINER_TOOLBAR = [
    'microphone',
    'camera',
    'desktop',
    'chat',
    'participants-pane',
    'raisehand',
    'tileview',
    'fullscreen',
    'display-capture',
    'settings',
    'hangup',
];

const STUDENT_TOOLBAR = [
    'microphone',
    'camera',
    'chat',
    'participants-pane',
    'raisehand',
    'tileview',
    'fullscreen',
    'hangup',
];

const JitsiRoom: React.FC<JitsiRoomProps> = ({ roomName, userName, isTrainer, onLeave, height = '70vh', onApiReady }) => {
    const apiRef = useRef<any>(null);

    return (
        <div className="w-full rounded-2xl overflow-hidden bg-black" style={{ height: height }}>
            <JitsiMeeting
                domain="meet.jit.si"
                roomName={roomName}
                configOverwrite={{
                    startWithAudioMuted: !isTrainer,
                    startWithVideoMuted: !isTrainer,
                    prejoinPageEnabled: false,
                    disableModeratorIndicator: false,
                    enableEmailInStats: false,
                    enableClosePage: false,
                    toolbarButtons: isTrainer ? TRAINER_TOOLBAR : STUDENT_TOOLBAR,
                }}
                interfaceConfigOverwrite={{
                    DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
                    SHOW_JITSI_WATERMARK: false,
                    SHOW_WATERMARK_FOR_GUESTS: false,
                    DEFAULT_BACKGROUND: '#07090c',
                }}
                userInfo={{
                    displayName: userName,
                    email: '',
                }}
                onApiReady={(externalApi) => {
                    apiRef.current = externalApi;
                    if (onApiReady) onApiReady(externalApi);
                    
                    externalApi.addEventListeners({
                        readyToClose: () => {
                            if (onLeave) onLeave();
                        },
                    });
                }}
                getIFrameRef={(iframeRef) => {
                    iframeRef.style.width = '100%';
                    iframeRef.style.height = '100%';
                    iframeRef.style.border = 'none';
                }}
            />
        </div>
    );
};

export default JitsiRoom;
