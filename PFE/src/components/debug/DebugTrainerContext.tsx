import React, { useState } from 'react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

const DebugTrainerContext = () => {
    const { user, login, logout } = useAuth();
    const [logs, setLogs] = useState<string[]>([]);

    const addLog = (message: string) => {
        setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
    };

    const handleLogin = async () => {
        try {
            addLog('Attempting login as trainer1@eduplus.tn...');
            await login('trainer1@eduplus.tn', 'password123');
            addLog('✅ Login successful!');
            addLog(`User role: ${user?.role}`);
        } catch (error) {
            addLog(`❌ Login failed: ${error}`);
        }
    };

    const handleFetchContexts = async () => {
        try {
            addLog('Fetching trainer contexts...');
            const response = await api.get('/trainer/get-context');
            addLog(`✅ Fetch successful! Status: ${response.status}`);
            addLog(`Missions count: ${response.data.data.missions?.length || 0}`);
            addLog(`Response: ${JSON.stringify(response.data, null, 2)}`);
        } catch (error: any) {
            addLog(`❌ Fetch failed: ${error.message}`);
            if (error.response) {
                addLog(`Error status: ${error.response.status}`);
                addLog(`Error data: ${JSON.stringify(error.response.data)}`);
            }
        }
    };

    const handleCheckStorage = () => {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        addLog(`Token exists: ${!!token}`);
        addLog(`User in storage: ${userStr || 'None'}`);
    };

    return (
        <div className="p-8 bg-black text-heading min-h-screen">
            <h1 className="text-2xl font-bold mb-6">Debug Trainer Context</h1>
            
            <div className="space-y-4 mb-8">
                <button 
                    onClick={handleLogin}
                    className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700"
                >
                    Login as Trainer1
                </button>
                
                <button 
                    onClick={handleFetchContexts}
                    className="px-4 py-2 bg-green-600 rounded hover:bg-green-700 ml-4"
                >
                    Fetch Contexts
                </button>
                
                <button 
                    onClick={handleCheckStorage}
                    className="px-4 py-2 bg-yellow-600 rounded hover:bg-yellow-700 ml-4"
                >
                    Check Storage
                </button>
                
                <button 
                    onClick={logout}
                    className="px-4 py-2 bg-red-600 rounded hover:bg-red-700 ml-4"
                >
                    Logout
                </button>
            </div>

            <div className="bg-gray-900 p-4 rounded-lg max-h-96 overflow-y-auto">
                <h2 className="text-lg font-bold mb-4">Debug Logs:</h2>
                {logs.map((log, index) => (
                    <div key={index} className="text-sm font-mono mb-1">
                        {log}
                    </div>
                ))}
            </div>

            <div className="mt-8">
                <h2 className="text-lg font-bold mb-4">Current User:</h2>
                <pre className="bg-gray-900 p-4 rounded-lg">
                    {JSON.stringify(user, null, 2)}
                </pre>
            </div>
        </div>
    );
};

export default DebugTrainerContext;
