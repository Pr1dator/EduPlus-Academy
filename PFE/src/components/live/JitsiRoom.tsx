import React, { useRef } from 'react';
import { JitsiMeeting } from '@jitsi/react-sdk';

interface JitsiRoomProps {
    roomName: string;
    userName: string;
    isTrainer: boolean;
    onLeave: () => void;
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

const JitsiRoom: React.FC<JitsiRoomProps> = ({ roomName, userName, isTrainer, onLeave }) => {
    const apiRef = useRef<any>(null);

    return (
        <div className="w-full rounded-2xl border border-divider overflow-hidden bg-black" style={{ minHeight: '70vh' }}>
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
                    externalApi.addListener('readyToClose', () => {
                        onLeave();
                    });
                }}
                getIFrameRef={(iframeRef) => {
                    iframeRef.style.width = '100%';
                    iframeRef.style.height = '70vh';
                    iframeRef.style.border = 'none';
                }}
            />
        </div>
    );
};

export default JitsiRoom;
