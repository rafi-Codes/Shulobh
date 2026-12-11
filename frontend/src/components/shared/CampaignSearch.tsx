"use client";

import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Clock3, Flame, PackageSearch, Search, X } from "lucide-react";
import { products } from "@/mock/products";
import { useDemoStore } from "@/store/demo-store";
import { usePrivacyConsent } from "@/components/shared/PrivacyConsent";

const RECENT_SEARCHES_KEY = "shulobh-recent-searches";
const MAX_RECENT_SEARCHES = 5;

function getRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string").slice(0, MAX_RECENT_SEARCHES)
      : [];
  } catch {
    return [];
  }
}

function persistRecentSearches(searches: string[]): void {
  try {
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(searches));
  } catch {
    // Recent suggestions remain available in this page when storage is unavailable.
  }
}

export function CampaignSearch() {
  const t = useTranslations();
  const privacyConsent = usePrivacyConsent(t("privacyPurposeSearch"));
  const router = useRouter();
  const locale = useDemoStore((state) => state.locale);
  const campaignQuery = useDemoStore((state) => state.campaignQuery);
  const setCampaignQuery = useDemoStore((state) => state.setCampaignQuery);
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(getRecentSearches);
  const containerRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const query = campaignQuery.trim().toLocaleLowerCase();
  const matchingRecent = recentSearches.filter((item) => item.toLocaleLowerCase().includes(query));
  const trending = products.map(({ id, name, nameBn }) => ({
    id,
    label: locale === "bn" ? nameBn : name,
  }));
  const matchingTrending = trending.filter(({ label }) => label.toLocaleLowerCase().includes(query));
  const showRecent = matchingRecent.length > 0;
  const showTrending = matchingTrending.length > 0;

  useEffect(() => {
    function handleOutsidePointerDown(event: globalThis.PointerEvent) {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () => document.removeEventListener("pointerdown", handleOutsidePointerDown);
  }, []);

  function rememberSearch(value: string) {
    const normalized = value.trim();
    if (!normalized) return;
    const next = [
      normalized,
      ...recentSearches.filter((item) => item.toLocaleLowerCase() !== normalized.toLocaleLowerCase()),
    ].slice(0, MAX_RECENT_SEARCHES);
    setRecentSearches(next);
    persistRecentSearches(next);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!privacyConsent.requireConsent()) {
      setIsOpen(true);
      return;
    }
    rememberSearch(campaignQuery);
    setIsOpen(false);
    router.push("/home/");
  }

  function selectSuggestion(value: string) {
    if (!privacyConsent.requireConsent()) {
      setIsOpen(true);
      return;
    }
    setCampaignQuery(value);
    rememberSearch(value);
    setIsOpen(false);
    router.push("/home/");
  }

  function removeRecentSearch(event: MouseEvent<HTMLButtonElement>, value: string) {
    event.stopPropagation();
    const next = recentSearches.filter((item) => item !== value);
    setRecentSearches(next);
    persistRecentSearches(next);
  }

  return (
    <form
      className="header-search"
      role="search"
      aria-label={t("searchLabel")}
      ref={containerRef}
      onSubmit={submitSearch}
    >
      <div className={`header-search-control${isOpen ? " is-focused" : ""}`}>
        <Search size={18} aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-label={t("searchLabel")}
          aria-autocomplete="list"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls="campaign-search-suggestions"
          placeholder={t("searchPlaceholder")}
          value={campaignQuery}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setCampaignQuery(event.target.value);
            setIsOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setIsOpen(false);
          }}
        />
        {campaignQuery && (
          <button
            className="header-search-clear"
            type="button"
            aria-label={t("clearSearch")}
            onClick={() => {
              setCampaignQuery("");
              setIsOpen(true);
              inputRef.current?.focus();
            }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      {isOpen && (
        <div
          className="search-suggestions"
          id="campaign-search-suggestions"
          role="dialog"
          aria-label={t("searchSuggestions")}
        >
          {showRecent && (
            <section className="search-suggestion-section" aria-labelledby="recent-search-heading">
              <h2 id="recent-search-heading">{t("recentSearches")}</h2>
              <ul>
                {matchingRecent.map((item) => (
                  <li key={item}>
                    <button className="search-suggestion-option" type="button" onClick={() => selectSuggestion(item)}>
                      <Clock3 size={16} aria-hidden="true" />
                      <span>{item}</span>
                    </button>
                    <button
                      className="search-suggestion-remove"
                      type="button"
                      aria-label={t("removeRecentSearch", { query: item })}
                      onClick={(event) => removeRecentSearch(event, item)}
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {showTrending && (
            <section className="search-suggestion-section" aria-labelledby="trending-search-heading">
              <h2 id="trending-search-heading">{t("trendingSearches")}</h2>
              <ul>
                {matchingTrending.map(({ id, label }) => (
                  <li key={id}>
                    <button className="search-suggestion-option" type="button" onClick={() => selectSuggestion(label)}>
                      <span className="search-suggestion-type" aria-hidden="true">
                        {query ? <PackageSearch size={16} /> : <Flame size={16} />}
                      </span>
                      <span>{label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {!showRecent && !showTrending && <p className="search-suggestion-empty">{t("noSearchSuggestions")}</p>}
          {privacyConsent.field}
        </div>
      )}
    </form>
  );
}
