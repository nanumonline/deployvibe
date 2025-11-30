import React, { createContext, useContext, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

type NotificationType = 'success' | 'error' | 'info' | 'warning';

interface NotificationContextType {
  notify: (type: NotificationType, title: string, description?: string) => void;
  notifyDeploymentStarted: (projectName: string) => void;
  notifyDeploymentSuccess: (projectName: string) => void;
  notifyDeploymentError: (projectName: string, error: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const notify = useCallback((type: NotificationType, title: string, description?: string) => {
    const variants: Record<NotificationType, 'default' | 'destructive'> = {
      success: 'default',
      error: 'destructive',
      info: 'default',
      warning: 'default',
    };

    toast({
      title,
      description,
      variant: variants[type],
    });
  }, []);

  const notifyDeploymentStarted = useCallback((projectName: string) => {
    notify('info', '🚀 Deployment Started', `${projectName} is now building...`);
  }, [notify]);

  const notifyDeploymentSuccess = useCallback((projectName: string) => {
    notify('success', '✅ Deployment Successful', `${projectName} is now live!`);
  }, [notify]);

  const notifyDeploymentError = useCallback((projectName: string, error: string) => {
    notify('error', '❌ Deployment Failed', `${projectName}: ${error}`);
  }, [notify]);

  return (
    <NotificationContext.Provider
      value={{
        notify,
        notifyDeploymentStarted,
        notifyDeploymentSuccess,
        notifyDeploymentError,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};
