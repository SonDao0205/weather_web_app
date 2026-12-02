"use client";

import { ChevronLeft, ChevronRight, Clock3, Droplet } from "lucide-react";
import { useRef, useState } from "react";
import type { WeatherData } from "@/lib/weather";
import { formatValue } from "./current-weather";
import { WeatherIcon } from "./weather-icon";

type Period = "past" | "future";

export function HourlyOutlook({ data }: { data: WeatherData }) {
  const [period, setPeriod] = useState<Period>("future");
  const timeline = useRef<HTMLUListElement>(null);
  const points = data[period];
  const timeFormat = new Intl.DateTimeFormat("en-GB", { timeZone: data.timezone, hour: "2-digit", minute: "2-digit" });
  const dayFormat = new Intl.DateTimeFormat("en-GB", { timeZone: data.timezone, day: "numeric", month: "short" });

  function moveTimeline(direction: number) {
    const list = timeline.current;
    if (list) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      list.scrollBy({ left: direction * list.clientWidth * 0.68, behavior: reduceMotion ? "instant" : "smooth" });
    }
  }

  function selectPeriod(nextPeriod: Period) {
    if (nextPeriod !== period) timeline.current?.scrollTo({ left: 0, behavior: "instant" });
    setPeriod(nextPeriod);
  }

  return (
    <section className="outlook" aria-labelledby="outlook-heading">
      <div className="outlook-heading">
        <div className="section-title">
          <Clock3 size={22} aria-hidden="true" />
          <h2 id="outlook-heading">Hourly outlook</h2>
        </div>
        <div className="period-selector" role="group" aria-label="Hourly period">
          <button type="button" aria-pressed={period === "past"} onClick={() => selectPeriod("past")}>Past 24h</button>
          <button type="button" aria-pressed={period === "future"} onClick={() => selectPeriod("future")}>Next 24h</button>
        </div>
      </div>

      {points.length > 0 ? (
        <>
          <ul className="timeline" ref={timeline} aria-label={period === "past" ? "Past 24 hours" : "Next 24 hours"} tabIndex={0}>
            {points.map((point) => (
              <li className="hour" key={point.time}>
                <time dateTime={new Date(point.time).toISOString()}>
                  {timeFormat.format(point.time)}
                  <span>{dayFormat.format(point.time)}</span>
                </time>
                <div className="hour-condition" title={point.conditions}>
                  <WeatherIcon icon={point.icon} />
                  <span className="visually-hidden">{point.conditions}</span>
                </div>
                <p className="hour-temp">{formatValue(point.temperature, "°")}</p>
                <p className="hour-rain"><Droplet size={13} aria-hidden="true" /><span className="visually-hidden">Chance of rain </span>{formatValue(point.rainChance, "%")}</p>
              </li>
            ))}
          </ul>
          <div className="outlook-bottom">
            <p>{dayFormat.format(points[0].time)} – {dayFormat.format(points[points.length - 1].time)} <span>·</span> Local time</p>
            <div className="timeline-controls">
              <button className="icon-button" onClick={() => moveTimeline(-1)} aria-label="Scroll to earlier hours" type="button"><ChevronLeft size={20} /></button>
              <button className="icon-button" onClick={() => moveTimeline(1)} aria-label="Scroll to later hours" type="button"><ChevronRight size={20} /></button>
            </div>
          </div>
        </>
      ) : (
        <p className="empty-period" role="status">No hourly data is available for this period.</p>
      )}
    </section>
  );
}
