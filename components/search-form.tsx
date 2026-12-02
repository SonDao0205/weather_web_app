"use client";

import { LocateFixed, Search } from "lucide-react";
import { useState, type FormEvent, type RefObject } from "react";
import { validateLocation } from "@/lib/location";

export function SearchForm({
  inputRef,
  locating,
  onSearch,
  onLocate,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  locating: boolean;
  onSearch: (location: string) => void;
  onLocate: () => void;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateLocation(value);
    setError(validationError);

    if (validationError) {
      inputRef.current?.focus();
      return;
    }

    onSearch(value.trim());
  }

  return (
    <form className="search-form" role="search" onSubmit={handleSubmit} noValidate>
      <div className="search-field">
        <div className="search-input">
          <Search size={19} aria-hidden="true" />
          <label className="visually-hidden" htmlFor="location">Location</label>
          <input
            id="location"
            ref={inputRef}
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              if (error) setError(validateLocation(event.target.value));
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "location-error" : undefined}
            autoComplete="off"
            placeholder="Search city or postcode"
            type="search"
          />
          <button className="search-button" type="submit">Search</button>
        </div>
        {error && <p className="field-error" id="location-error" role="alert">{error}</p>}
      </div>
      <button
        className="icon-button locate-button"
        type="button"
        title="Use my location"
        aria-label="Use my location"
        disabled={locating}
        onClick={onLocate}
      >
        <LocateFixed size={21} aria-hidden="true" />
      </button>
    </form>
  );
}
