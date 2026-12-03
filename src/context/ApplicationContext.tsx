import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useState } from "react";
import type { ApplicationValues } from "../schemas/applicationSchema";
import type { Application } from "../storage/applicationStorage";
import {
    loadApplications,
    saveApplications,
} from "../storage/applicationStorage";

type ApplicationContextType = {
  applications: Application[];
  loading: boolean;
  addApplication: (values: ApplicationValues) => Promise<void>;
  updateApplication: (id: string, values: ApplicationValues) => Promise<void>;
  removeApplication: (id: string) => Promise<void>;
};

const ApplicationContext = createContext<ApplicationContextType | undefined>(
  undefined,
);

export const ApplicationProvider = ({ children }: { children: ReactNode }) => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const saved = await loadApplications();
      setApplications(saved);
      setLoading(false);
    };

    load();
  }, []);

  const addApplication = async (values: ApplicationValues) => {
    const newApplication: Application = {
      ...values,
      id: Date.now().toString(),
    };

    const updated = [...applications, newApplication];

    await saveApplications(updated);
    setApplications(updated);
  };

  const updateApplication = async (id: string, values: ApplicationValues) => {
    const updated = applications.map((application) =>
      application.id === id ? { ...values, id } : application,
    );

    await saveApplications(updated);
    setApplications(updated);
  };

  const removeApplication = async (id: string) => {
    const updated = applications.filter((application) => application.id !== id);

    await saveApplications(updated);
    setApplications(updated);
  };

  return (
    <ApplicationContext.Provider
      value={{
        applications,
        loading,
        addApplication,
        updateApplication,
        removeApplication,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
};

export const useApplications = () => {
  const context = useContext(ApplicationContext);

  if (!context) {
    throw new Error("useApplications must be used inside ApplicationProvider");
  }

  return context;
};
