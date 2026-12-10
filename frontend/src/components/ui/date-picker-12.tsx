"use client";

import { useId, useState } from "react";
import { CalendarDatePicker, formatDateForInput } from "@/components/ui/calendar-date-picker";

type DatePicker12Props = {
  startLabel: string;
  endLabel: string;
  startDateLabel: string;
  endDateLabel: string;
  startTimeLabel: string;
  endTimeLabel: string;
  startName: string;
  endName: string;
  defaultMonth?: Date;
  required?: boolean;
};

const initialTimeFrom = "10:10:00";
const initialTimeTo = "18:10:00";

function toLocalDateTime(date: Date | undefined, time: string) {
  if (!date || !time) return "";
  const normalizedTime = time.length === 5 ? `${time}:00` : time;
  return `${formatDateForInput(date)}T${normalizedTime}`;
}

export default function DatePicker12({
  startLabel,
  endLabel,
  startDateLabel,
  endDateLabel,
  startTimeLabel,
  endTimeLabel,
  startName,
  endName,
  defaultMonth,
  required = false,
}: DatePicker12Props) {
  const id = useId();
  const [dateFrom, setDateFrom] = useState<Date>();
  const [dateTo, setDateTo] = useState<Date>();
  const [timeFrom, setTimeFrom] = useState(initialTimeFrom);
  const [timeTo, setTimeTo] = useState(initialTimeTo);
  const startDateTime = toLocalDateTime(dateFrom, timeFrom);
  const endDateTime = toLocalDateTime(dateTo, timeTo);

  function updateStartDate(date: Date | undefined) {
    setDateFrom(date);
    if (date && dateTo && dateTo < date) setDateTo(undefined);
  }

  return (
    <div className="date-time-range-picker">
      <input type="hidden" name={startName} value={startDateTime} />
      <input type="hidden" name={endName} value={endDateTime} />

      <div className="date-time-range-row" data-pickup-window="start">
        <p className="date-time-range-label">{startLabel}</p>
        <div className="date-time-range-controls">
          <CalendarDatePicker
            value={dateFrom}
            onChange={updateStartDate}
            ariaLabel={startDateLabel}
            defaultMonth={defaultMonth}
          />
          <div className="date-time-range-time-field">
            <label className="sr-only" htmlFor={`${id}-time-from`}>{startTimeLabel}</label>
            <input
              className="input date-time-range-time"
              type="time"
              id={`${id}-time-from`}
              step={1}
              value={timeFrom}
              required={required}
              onChange={(event) => setTimeFrom(event.currentTarget.value)}
            />
          </div>
        </div>
      </div>

      <div className="date-time-range-row" data-pickup-window="end">
        <p className="date-time-range-label">{endLabel}</p>
        <div className="date-time-range-controls">
          <CalendarDatePicker
            value={dateTo}
            onChange={setDateTo}
            ariaLabel={endDateLabel}
            defaultMonth={dateTo ?? dateFrom ?? defaultMonth}
            minDate={dateFrom}
            captionLayout="dropdown"
          />
          <div className="date-time-range-time-field">
            <label className="sr-only" htmlFor={`${id}-time-to`}>{endTimeLabel}</label>
            <input
              className="input date-time-range-time"
              type="time"
              id={`${id}-time-to`}
              step={1}
              value={timeTo}
              required={required}
              onChange={(event) => setTimeTo(event.currentTarget.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
