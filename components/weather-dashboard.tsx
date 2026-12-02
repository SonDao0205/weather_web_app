"use client";

import { CloudAlert, CloudOff, CloudSun, LoaderCircle, RefreshCw, SearchX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { WeatherData, WeatherResult, WeatherTarget } from "@/lib/weather";
import { CurrentWeather } from "./current-weather";
import { HourlyOutlook } from "./hourly-outlook";
import { SearchForm } from "./search-form";

const defaultTarget = { location: "London, UK" };

type WeatherRequest = WeatherTarget | "default" | "locate";
type View =
  | { status: "loading"; message: string; locating: boolean }
  | { status: "refreshing"; data: WeatherData; request: WeatherTarget }
  | (WeatherResult & { request: WeatherRequest });

function getCurrentLocation(signal: AbortSignal): Promise<WeatherTarget | null> {
  return new Promise((resolve) => {
    const { geolocation } = navigator;
    if (!geolocation || signal.aborted) {
      resolve(null);
      return;
    }

    function finish(target: WeatherTarget | null) {
      window.clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
      resolve(target);
    }

    function cancel() {
      finish(null);
    }

    const timer = window.setTimeout(cancel, 6500);
    signal.addEventListener("abort", cancel, { once: true });
    geolocation.getCurrentPosition(
      ({ coords }) => finish({ lat: Number(coords.latitude.toFixed(4)), lon: Number(coords.longitude.toFixed(4)) }),
      cancel,
      { timeout: 6000, maximumAge: 300_000 },
    );
  });
}

async function fetchWeather(target: WeatherTarget, signal: AbortSignal): Promise<WeatherResult> {
  const params = "location" in target
    ? new URLSearchParams({ location: target.location })
    : new URLSearchParams({ lat: String(target.lat), lon: String(target.lon) });
  const response = await fetch(`/api/weather?${params}`, { cache: "no-store", signal });
  return await response.json() as WeatherResult;
}

export function WeatherDashboard() {
  const [view, setView] = useState<View>({ status: "loading", message: "Loading weather…", locating: true });
  const activeRequest = useRef<AbortController | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  const loadWeather = useCallback(async (request: WeatherRequest, previousData?: WeatherData) => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    const { signal } = controller;
    const locating = typeof request === "string";
    if (!locating && previousData) {
      setView({ status: "refreshing", data: previousData, request });
    } else {
      setView({ status: "loading", message: locating ? "Finding your location…" : "Loading weather…", locating });
    }

    let retryRequest = request;
    try {
      let target: WeatherTarget;
      if (typeof request === "string") {
        const coordinates = await getCurrentLocation(signal);
        if (signal.aborted) return;
        if (!coordinates && request === "locate") {
          setView({
            status: "error",
            message: "Allow location access in your browser or search for a city or postcode.",
            request,
          });
          return;
        }
        target = coordinates ?? defaultTarget;
        setView({ status: "loading", message: "Loading weather…", locating: false });
      } else {
        target = request;
      }

      retryRequest = target;
      const result = await fetchWeather(target, signal);
      if (!signal.aborted) setView({ ...result, request: target });
    } catch {
      if (!signal.aborted) {
        setView({
          status: "error",
          message: "Check your connection and try again.",
          request: retryRequest,
        });
      }
    }
  }, []);

  useEffect(() => {
    void loadWeather("default");
    return () => activeRequest.current?.abort();
  }, [loadWeather]);

  return (
    <>
      <header className="site-header">
        <div className="shell header-content">
          <div className="wordmark" aria-label="Isobar">
            <span className="brand-mark"><CloudSun size={23} strokeWidth={2.05} aria-hidden="true" /></span>
            <span>isobar<span className="brand-period">.</span></span>
          </div>
          <span className="unit-label"><span>°C</span> Metric units</span>
        </div>
      </header>

      <main className="shell dashboard">
        <div className="dashboard-intro">
          <h1>Weather outlook</h1>
          <SearchForm
            inputRef={searchInput}
            locating={view.status === "loading" && view.locating}
            onSearch={(location) => void loadWeather({ location })}
            onLocate={() => void loadWeather("locate")}
          />
        </div>

        {(view.status === "success" || view.status === "refreshing") && (
          <>
            <CurrentWeather
              data={view.data}
              refreshing={view.status === "refreshing"}
              onRefresh={() => void loadWeather(view.request, view.data)}
            />
            <HourlyOutlook key={view.data.location} data={view.data} />
          </>
        )}
        {view.status === "loading" && <LoadingWeather message={view.message} />}
        {(view.status === "error" || view.status === "empty") && (
          <WeatherNotice
            kind={view.status}
            message={view.message}
            locatingError={view.request === "locate"}
            onAction={() => {
              if (view.status === "empty" || view.request === "locate") searchInput.current?.focus();
              else void loadWeather(view.request);
            }}
          />
        )}

        <footer className="data-footer">
          <CloudSun size={16} aria-hidden="true" />
          Weather data by <a href="https://www.visualcrossing.com/">Visual Crossing Weather</a>
        </footer>
      </main>
    </>
  );
}

function LoadingWeather({ message }: { message: string }) {
  return (
    <>
      <section className="weather-hero state-hero">
        <div className="hero-top">
          <p className="eyebrow"><span className="status-dot" /> Current weather</p>
        </div>
        <div className="state-content" role="status">
          <span className="state-icon"><LoaderCircle className="spinner" aria-hidden="true" size={29} /></span>
          <h2>{message}</h2>
        </div>
      </section>
      <div className="outlook loading-outlook" aria-hidden="true">
        <span className="skeleton skeleton-heading" />
        <div className="skeleton-row">
          {Array.from({ length: 8 }, (_, index) => <span className="skeleton skeleton-hour" key={index} />)}
        </div>
      </div>
    </>
  );
}

function WeatherNotice({
  kind,
  message,
  locatingError,
  onAction,
}: {
  kind: "empty" | "error";
  message: string;
  locatingError: boolean;
  onAction: () => void;
}) {
  const empty = kind === "empty";
  const Icon = empty ? SearchX : locatingError ? CloudAlert : CloudOff;
  const ActionIcon = empty || locatingError ? null : RefreshCw;
  const title = empty ? "No location found" : locatingError ? "Location access unavailable" : "Weather is unavailable";

  return (
    <section className="weather-hero state-hero">
      <div className="hero-top">
        <p className="eyebrow"><span className="status-dot" /> Current weather</p>
      </div>
      <div className="state-content">
        <span className="state-icon"><Icon aria-hidden="true" size={29} /></span>
        <div role={empty ? "status" : "alert"}>
          <h2>{title}</h2>
          <p>{message}</p>
        </div>
        <button className="state-button" type="button" onClick={onAction}>
          {ActionIcon && <ActionIcon aria-hidden="true" size={16} />}
          {empty || locatingError ? "Search a location" : "Try again"}
        </button>
      </div>
    </section>
  );
}
