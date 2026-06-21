"use client";

import Link from "next/link";
import { ArrowRightLeft } from "lucide-react";
import { useMemo, useState } from "react";

type CurrencyCode =
  | "USD"
  | "EUR"
  | "GBP"
  | "JPY"
  | "TRY"
  | "THB"
  | "IDR"
  | "AED"
  | "MVR"
  | "MXN"
  | "MAD"
  | "VND"
  | "KRW"
  | "UZS"
  | "SGD"
  | "AUD"
  | "CAD"
  | "CHF"
  | "SEK"
  | "NOK"
  | "PLN";

const ratesToUSD: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.78,
  JPY: 157,
  TRY: 32.7,
  THB: 36.4,
  IDR: 16200,
  AED: 3.67,
  MVR: 15.4,
  MXN: 18.2,
  MAD: 9.95,
  VND: 25400,
  KRW: 1380,
  UZS: 12600,
  SGD: 1.35,
  AUD: 1.51,
  CAD: 1.36,
  CHF: 0.89,
  SEK: 10.45,
  NOK: 10.65,
  PLN: 3.95,
};

const currencyNames: Record<CurrencyCode, string> = {
  USD: "US Dollar",
  EUR: "Euro",
  GBP: "British Pound",
  JPY: "Japanese Yen",
  TRY: "Turkish Lira",
  THB: "Thai Baht",
  IDR: "Indonesian Rupiah",
  AED: "UAE Dirham",
  MVR: "Maldivian Rufiyaa",
  MXN: "Mexican Peso",
  MAD: "Moroccan Dirham",
  VND: "Vietnamese Dong",
  KRW: "South Korean Won",
  UZS: "Uzbek Som",
  SGD: "Singapore Dollar",
  AUD: "Australian Dollar",
  CAD: "Canadian Dollar",
  CHF: "Swiss Franc",
  SEK: "Swedish Krona",
  NOK: "Norwegian Krone",
  PLN: "Polish Zloty",
};

const currencies = Object.keys(ratesToUSD) as CurrencyCode[];
const quickCurrencies = currencies.filter((currency) => currency !== "USD");

function convert(amount: number, from: CurrencyCode, to: CurrencyCode) {
  return (amount / ratesToUSD[from]) * ratesToUSD[to];
}

function formatCurrency(value: number, currency: CurrencyCode) {
  const maximumFractionDigits = ["JPY", "IDR", "VND", "KRW", "UZS"].includes(currency) ? 0 : 2;
  return value.toLocaleString(undefined, { maximumFractionDigits });
}

function CurrencyConverter() {
  const [amount, setAmount] = useState(100);
  const [from, setFrom] = useState<CurrencyCode>("USD");
  const [to, setTo] = useState<CurrencyCode>("EUR");

  const result = useMemo(() => convert(amount, from, to), [amount, from, to]);

  const swapCurrencies = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <section className="rounded-4xl border border-[#DDD] bg-white/80 p-6 shadow-2xl shadow-[#FF6B6B]/20 backdrop-blur">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#FF6B6B]">Travel FX</p>
          <h1 className="mt-3 text-4xl font-semibold text-[#2D2D2D] sm:text-5xl">Currency Converter</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#666]">
            Budget trips with indicative mid-2025 rates for popular travel currencies.
          </p>
        </div>
        <button
          type="button"
          onClick={swapCurrencies}
          className="inline-flex items-center justify-center gap-2 rounded-3xl bg-[#FF6B6B] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#FF8787]"
        >
          <ArrowRightLeft className="h-4 w-4" />
          Swap
        </button>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_1fr_1.2fr]">
        <label className="grid gap-2 text-sm uppercase tracking-[0.2em] text-[#999]">
          Amount
          <input
            type="number"
            min={0}
            value={amount}
            onChange={(event) => setAmount(Number(event.target.value) || 0)}
            className="rounded-3xl border border-[#DDD] bg-white px-4 py-4 text-lg font-semibold normal-case tracking-normal text-[#2D2D2D] outline-none transition focus:border-[#FF6B6B]"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <CurrencySelect label="From" value={from} onChange={setFrom} />
          <CurrencySelect label="To" value={to} onChange={setTo} />
        </div>
        <div className="rounded-3xl border border-[#FFD93D] bg-[#FFD93D]/15 p-5">
          <p className="text-xs uppercase tracking-[0.24em] text-[#999]">Converted value</p>
          <p className="mt-3 text-4xl font-semibold text-[#2D2D2D]">
            {formatCurrency(result, to)} {to}
          </p>
          <p className="mt-3 text-sm text-[#666]">
            {formatCurrency(amount, from)} {from} · 1 USD = {formatCurrency(ratesToUSD[to], to)} {to}
          </p>
        </div>
      </div>

      <div className="mt-8">
        <p className="text-xs uppercase tracking-[0.28em] text-[#FF6B6B]">Quick convert</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickCurrencies.map((currency) => (
            <div key={currency} className="rounded-3xl border border-[#DDD] bg-white p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[#999]">{currency}</p>
              <p className="mt-2 text-xl font-semibold text-[#2D2D2D]">
                {formatCurrency(convert(amount, from, currency), currency)}
              </p>
              <p className="mt-1 text-xs text-[#666]">{currencyNames[currency]}</p>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-6 rounded-3xl border border-[#DDD] bg-white px-4 py-3 text-sm leading-6 text-[#666]">
        Rates are indicative and updated periodically. Always check your bank&apos;s rate before transferring.
      </p>
    </section>
  );
}

function CurrencySelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: CurrencyCode;
  onChange: (value: CurrencyCode) => void;
}) {
  return (
    <label className="grid gap-2 text-sm uppercase tracking-[0.2em] text-[#999]">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as CurrencyCode)}
        className="rounded-3xl border border-[#DDD] bg-white px-4 py-4 font-semibold normal-case tracking-normal text-[#2D2D2D] outline-none transition focus:border-[#FF6B6B]"
      >
        {currencies.map((currency) => (
          <option key={currency} value={currency}>
            {currency} · {currencyNames[currency]}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function CurrencyPage() {
  return (
    <main className="min-h-screen bg-[#FFFBF5] px-5 py-10 text-[#2D2D2D] sm:px-8 lg:px-10">
      <section className="relative z-10 mx-auto max-w-7xl">
        <nav className="flex items-center justify-between gap-3">
          <Link href="/" className="font-semibold text-[#2D2D2D]">Traveler Atlas</Link>
          <Link href="/compare" className="rounded-full border border-[#DDD] bg-white/60 px-4 py-2 text-sm font-semibold text-[#2D2D2D]">
            Compare
          </Link>
        </nav>
        <div className="mt-16">
          <CurrencyConverter />
        </div>
      </section>
    </main>
  );
}
