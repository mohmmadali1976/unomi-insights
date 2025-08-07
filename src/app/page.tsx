"use client";

import { useState, useEffect } from "react";

// A component for the metric card to avoid repetition
const MetricCard = ({ title, value, loading, error, unit = "" }: { title: string, value: string | number | null, loading: boolean, error: string | null, unit?: string }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold text-gray-700">{title}</h2>
      {loading && <p className="text-2xl font-bold text-gray-900 mt-2">Loading...</p>}
      {error && <p className="text-2xl font-bold text-red-500 mt-2">Error</p>}
      {!loading && !error && value !== null && (
        <p className="text-3xl font-bold text-gray-900 mt-2">
          {value}
          {unit && <span className="text-lg font-medium text-gray-500 ml-1">{unit}</span>}
        </p>
      )}
    </div>
  );
};

export default function Home() {
  const [profileCount, setProfileCount] = useState<number | null>(null);
  const [sessionCount, setSessionCount] = useState<number | null>(null);
  const [eventCount, setEventCount] = useState<number | null>(null);
  const [avgSessionDuration, setAvgSessionDuration] = useState<number | null>(null);

  const [loading, setLoading] = useState({
    profiles: true,
    sessions: true,
    events: true,
    avgDuration: true,
  });
  const [error, setError] = useState<{ [key: string]: string | null }>({
    profiles: null,
    sessions: null,
    events: null,
    avgDuration: null,
  });

  const unomiApiBase = "http://localhost:8181/cxs";
  const authHeader = {
    "Content-Type": "application/json",
    "Authorization": "Basic a2FyYWY6a2FyYWY=",
  };
  const matchAllCondition = JSON.stringify({
    condition: {
      type: "matchAllCondition",
      parameterValues: {},
    },
  });

  useEffect(() => {
    const fetchMetric = async (
      url: string,
      setter: (data: any) => void,
      loadingKey: keyof typeof loading,
      errorKey: keyof typeof error
    ) => {
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: authHeader,
          body: matchAllCondition,
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setter(data);
      } catch (e: any) {
        setError(prev => ({ ...prev, [errorKey]: e.message }));
      } finally {
        setLoading(prev => ({ ...prev, [loadingKey]: false }));
      }
    };

    const fetchAvgDuration = async () => {
        try {
            const response = await fetch(`${unomiApiBase}/query/session/duration/avg`, {
                method: "POST",
                headers: authHeader,
                body: matchAllCondition,
            });
            if(!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setAvgSessionDuration(data._avg);
        } catch (e: any) {
            setError(prev => ({ ...prev, avgDuration: e.message }));
        } finally {
            setLoading(prev => ({ ...prev, avgDuration: false }));
        }
    }

    fetchMetric(`${unomiApiBase}/query/profile/count`, setProfileCount, 'profiles', 'profiles');
    fetchMetric(`${unomiApiBase}/query/session/count`, setSessionCount, 'sessions', 'sessions');
    fetchMetric(`${unomiApiBase}/query/event/count`, setEventCount, 'events', 'events');
    fetchAvgDuration();

  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800">Metrics Dashboard</h1>
      <p className="mt-4 text-gray-600">
        An overview of key metrics from Apache Unomi.
      </p>
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Profiles" value={profileCount} loading={loading.profiles} error={error.profiles} />
        <MetricCard title="Total Sessions" value={sessionCount} loading={loading.sessions} error={error.sessions} />
        <MetricCard title="Total Events" value={eventCount} loading={loading.events} error={error.events} />
        <MetricCard
            title="Avg. Session Duration"
            value={avgSessionDuration !== null ? (avgSessionDuration / 1000).toFixed(2) : null}
            loading={loading.avgDuration}
            error={error.avgDuration}
            unit="s"
        />
      </div>
    </div>
  );
}
