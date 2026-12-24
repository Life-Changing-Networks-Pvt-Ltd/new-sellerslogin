"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  LoaderCircle,
  Search,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Tags,
} from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  domainRequest,
  DomainApiError,
  type DomainCatalogue,
  type DomainOrder,
  type DomainQuote,
  type DomainResult,
  type DomainWallet,
} from "@/api/domainApi";
import {
  adminSignInUrl,
  beginDomainRegistration,
  domainRegistrationToken,
  DOMAIN_REGISTRATION_ENTRY,
} from "@/lib/domain-purchase";
import {
  DomainAttributes,
  DomainContactForm,
  emptyContact,
  type Attributes,
} from "./DomainContactForm";

const CART_KEY = "domain-purchase-cart";
const ORDER_KEY = "domain-purchase-orders";
const ATTEMPT_KEY = "domain-purchase-attempt";
const MAX_CART = 5;
const button =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#7030a0] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#57257d] disabled:cursor-not-allowed disabled:opacity-50";
const outline =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#7030a0] hover:bg-purple-50 disabled:opacity-50";
const card =
  "rounded-2xl border border-[#e8def1] bg-white p-5 shadow-sm sm:p-6";
const format = (value: number | null | undefined) =>
  value == null
    ? "Price unavailable"
    : `${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })} credits`;
const formatPrice = (value: number | null | undefined, currency: string) => {
  if (value == null || !currency) return "Price unavailable";
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
    }).format(value);
  } catch {
    return "Price unavailable";
  }
};
function formatCartTotal(items: DomainResult[]) {
  if (!items.length) return "—";
  const totals = new Map<string, number>();
  for (const item of items) {
    const { customerAmount, customerCurrency } = item.pricing;
    if (customerAmount == null || !customerCurrency) return "Price unavailable";
    totals.set(
      customerCurrency,
      (totals.get(customerCurrency) ?? 0) + customerAmount,
    );
  }
  return Array.from(totals, ([currency, amount]) =>
    formatPrice(amount, currency),
  ).join(" + ");
}
type CheckoutItem = {
  result: DomainResult;
  quote: DomainQuote;
  catalogue: DomainCatalogue;
  key: string;
  attributes: Attributes;
};
type PurchaseBody = {
  quoteId: string;
  contacts: (typeof emptyContact & { contactType: string })[];
  tldAttributes: Attributes;
  useTrusteeContact: false;
  dashboardSource: "ADMIN";
};
type Attempt = { domainName: string; key: string; body: PurchaseBody };
type Notice = { message: string; dashboard?: boolean };

function readSession<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(sessionStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}

function saveSession(key: string, value: unknown) {
  sessionStorage.setItem(key, JSON.stringify(value));
}

export default function DomainPurchase() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<DomainResult[]>([]);
  const [cart, setCart] = useState<DomainResult[]>([]);
  const [orders, setOrders] = useState<DomainOrder[]>([]);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchFailed, setSearchFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState<
    "search" | "cart" | "checkout" | "success"
  >("search");
  const [checkout, setCheckout] = useState<CheckoutItem[]>([]);
  const [wallet, setWallet] = useState<DomainWallet | null>(null);
  const [contact, setContact] = useState(emptyContact);
  const [notice, setNotice] = useState<Notice | null>(null);
  const searchAbort = useRef<AbortController | null>(null);
  const operation = useRef(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const savedCart = readSession<DomainResult[]>(CART_KEY, []);
      const savedOrders = readSession<DomainOrder[]>(ORDER_KEY, []);
      const savedAttempt = readSession<Attempt | null>(ATTEMPT_KEY, null);
      setCart(savedCart);
      setOrders(savedOrders);
      setAttempt(savedAttempt);
      setToken(domainRegistrationToken());
      setReady(true);
      if (savedCart.length || savedAttempt) setStage("cart");
      else if (savedOrders.length) setStage("success");
    });
    return () => {
      cancelAnimationFrame(frame);
      searchAbort.current?.abort();
    };
  }, []);

  const notify = (error: unknown) =>
    setNotice({
      message:
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      dashboard:
        error instanceof DomainApiError &&
        [401, 402, 403].includes(error.status),
    });
  const goAdmin = (destination: "/" | "/credits" = "/") => {
    try {
      window.location.assign(adminSignInUrl(destination));
    } catch (error) {
      notify(error);
    }
  };
  useEffect(() => {
    if (!notice) return;
    toast.warn(
      <div>
        <p>{notice.message}</p>
        {notice.dashboard && (
          <button
            className="mt-2 font-semibold text-[#7030a0] underline"
            onClick={() => {
              try {
                window.location.assign(adminSignInUrl("/credits"));
              } catch {
                toast.error("The vendor dashboard URL is not configured.");
              }
            }}
          >
            Open vendor dashboard →
          </button>
        )}
      </div>,
      { autoClose: notice.dashboard ? false : 6000 },
    );
  }, [notice]);
  const updateCart = (items: DomainResult[]) => {
    saveSession(CART_KEY, items);
    setCart(items);
  };
  const add = (result: DomainResult) => {
    if (cart.some((item) => item.domainName === result.domainName)) return;
    if (cart.length >= MAX_CART) {
      setNotice({
        message: `You can register up to ${MAX_CART} domains in one checkout.`,
      });
      return;
    }
    updateCart([...cart, result]);
  };

  async function search(event: FormEvent) {
    event.preventDefault();
    const value = query.trim();
    if (value.length < 2) return;
    searchAbort.current?.abort();
    const controller = new AbortController();
    searchAbort.current = controller;
    setSearching(true);
    setSearched(true);
    setSearchFailed(false);
    setResults([]);
    setNotice(null);
    try {
      const data = await domainRequest<{
        results: DomainResult[];
        partial: boolean;
      }>("/public/search/smart", {
        body: { query: value },
        signal: controller.signal,
      });
      if (!controller.signal.aborted) {
        setResults(data.results);
        if (data.partial)
          setNotice({
            message:
              "Some domain checks are temporarily unavailable. You can search again.",
          });
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setSearchFailed(true);
        notify(error);
      }
    } finally {
      if (!controller.signal.aborted) setSearching(false);
    }
  }

  async function prepareCheckout() {
    if (!token || operation.current || !cart.length) return;
    operation.current = true;
    setBusy(true);
    setNotice(null);
    try {
      const balance = await domainRequest<DomainWallet>("/public/checkout", {
        token,
      });
      setWallet(balance);
      const items = await Promise.all(
        cart.map(async (result) => {
          const catalogue = await domainRequest<DomainCatalogue>(
            `/catalogue/${encodeURIComponent(result.tld)}`,
            { token },
          );
          const quote = await domainRequest<DomainQuote>(
            "/quotes/registration",
            {
              token,
              body: { domainName: result.domainName, period: result.period },
            },
          );
          return {
            result,
            quote,
            catalogue,
            key: crypto.randomUUID(),
            attributes: {},
          };
        }),
      );
      setCheckout(items);
      setStage("checkout");
      const total = items.reduce(
        (sum, item) => sum + (item.quote.pricing.customerAmount ?? 0),
        0,
      );
      if (balance.availableCredits < total) {
        setNotice({
          message: `Insufficient credits! Add ${format(total - balance.availableCredits)} from your SellersLogin dashboard to continue.`,
          dashboard: true,
        });
      }
    } catch (error) {
      notify(error);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  async function changePeriod(index: number, period: number) {
    if (operation.current) return;
    operation.current = true;
    setBusy(true);
    setNotice(null);
    try {
      const item = checkout[index];
      const quote = await domainRequest<DomainQuote>("/quotes/registration", {
        token,
        body: { domainName: item.result.domainName, period },
      });
      setCheckout((previous) =>
        previous.map((entry, i) =>
          i === index ? { ...entry, quote, key: crypto.randomUUID() } : entry,
        ),
      );
      updateCart(
        cart.map((entry) =>
          entry.domainName === item.result.domainName
            ? { ...entry, period: quote.period }
            : entry,
        ),
      );
    } catch (error) {
      notify(error);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  const required = checkout.reduce(
    (sum, item) => sum + (item.quote.pricing.customerAmount ?? 0),
    0,
  );
  const shortfall = Math.max(0, required - (wallet?.availableCredits ?? 0));

  async function refreshCredits() {
    if (operation.current) return;
    operation.current = true;
    setBusy(true);
    try {
      const balance = await domainRequest<DomainWallet>("/wallet", { token });
      setWallet(balance);
      const missing = required - balance.availableCredits;
      if (missing > 0)
        setNotice({
          message: `Insufficient credits! Add ${format(missing)} from your SellersLogin dashboard.`,
          dashboard: true,
        });
      else toast.success("Your credit balance is ready for checkout.");
    } catch (error) {
      notify(error);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  async function submitAttempt(request: Attempt) {
    saveSession(ATTEMPT_KEY, request);
    setAttempt(request);
    let order: DomainOrder;
    try {
      order = await domainRequest<DomainOrder>("/purchases/registration", {
        token,
        body: request.body,
        key: request.key,
      });
    } catch (error) {
      if (
        error instanceof DomainApiError &&
        (error.orderFailed ||
          error.status === 400 ||
          error.code === "INSUFFICIENT_DOMAIN_CREDITS")
      ) {
        sessionStorage.removeItem(ATTEMPT_KEY);
        setAttempt(null);
      }
      throw error;
    }
    const nextOrders = [
      ...readSession<DomainOrder[]>(ORDER_KEY, []).filter(
        (entry) => entry.orderId !== order.orderId,
      ),
      order,
    ];
    saveSession(ORDER_KEY, nextOrders);
    setOrders(nextOrders);
    const remaining = readSession<DomainResult[]>(CART_KEY, []).filter(
      (entry) => entry.domainName !== request.domainName,
    );
    updateCart(remaining);
    sessionStorage.removeItem(ATTEMPT_KEY);
    setAttempt(null);
    return remaining;
  }

  async function purchase(event: FormEvent) {
    event.preventDefault();
    if (operation.current || !checkout.length || attempt) return;
    operation.current = true;
    setBusy(true);
    setNotice(null);
    try {
      if (
        checkout.some(
          (item) =>
            item.catalogue.capabilities?.requiresTrustee ||
            item.quote.pricing.customerAmount == null,
        )
      )
        throw new Error(
          "One of your domains requires support confirmation before it can be registered.",
        );
      if (
        checkout.some((item) => Date.parse(item.quote.expiresAt) <= Date.now())
      ) {
        setStage("cart");
        throw new Error(
          "Your price has expired. Review the cart to fetch updated prices.",
        );
      }
      const balance = await domainRequest<DomainWallet>("/wallet", { token });
      setWallet(balance);
      if (balance.availableCredits < required) {
        setNotice({
          message: `Insufficient credits! Add ${format(required - balance.availableCredits)} from your SellersLogin dashboard to continue.`,
          dashboard: true,
        });
        return;
      }
      const contacts = ["Registrant", "Admin", "Tech", "Billing"].map(
        (contactType) => ({
          ...contact,
          country: contact.country.toUpperCase(),
          contactType,
        }),
      );
      for (const item of checkout) {
        await submitAttempt({
          domainName: item.result.domainName,
          key: item.key,
          body: {
            quoteId: item.quote.quoteId,
            contacts,
            tldAttributes: item.attributes,
            useTrusteeContact: false,
            dashboardSource: "ADMIN",
          },
        });
      }
      setStage("success");
    } catch (error) {
      setStage("cart");
      notify(error);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  async function retryAttempt() {
    if (!attempt || !token || operation.current) return;
    operation.current = true;
    setBusy(true);
    setNotice(null);
    try {
      const remaining = await submitAttempt(attempt);
      setStage(remaining.length ? "cart" : "success");
    } catch (error) {
      // A definitive rejection permits a new quote; transport failures retain
      // the original request and idempotency key for safe recovery.
      if (
        error instanceof DomainApiError &&
        [
          "DOMAIN_QUOTE_EXPIRED",
          "DOMAIN_CAMPAIGN_REQUOTE_REQUIRED",
          "DOMAIN_CAMPAIGN_UNAVAILABLE",
          "INSUFFICIENT_DOMAIN_CREDITS",
          "DOMAIN_PURCHASE_FAILED",
          "DOMAIN_VALIDATION_ERROR",
        ].includes(error.code)
      ) {
        sessionStorage.removeItem(ATTEMPT_KEY);
        setAttempt(null);
      }
      notify(error);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#faf8fc] text-[#17152e]">
      <header className="sticky top-0 z-20 border-b border-purple-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <Image src="/brand.svg" width={36} height={36} alt="" />
            SellersLogin
          </Link>
          <button
            className={outline}
            onClick={() => setStage("cart")}
            disabled={busy || !ready}
          >
            <ShoppingCart size={18} /> Cart{" "}
            <span className="rounded-full bg-purple-100 px-2 py-0.5">
              {cart.length}
            </span>
          </button>
        </div>
      </header>
      <ToastContainer position="top-right" theme="light" newestOnTop />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-6 sm:py-8">
        {!ready ? (
          <p>Loading your cart…</p>
        ) : stage === "search" ? (
          <>
            <section className="overflow-hidden rounded-3xl border border-purple-100 bg-gradient-to-br from-white via-[#faf5ff] to-[#eee1ff] px-6 py-8 text-center sm:px-12 sm:py-12">
              <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-white text-[#7030a0] shadow-sm">
                <Globe2 size={30} />
              </div>
              <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
                Find the perfect domain{" "}
                <span className="text-[#7030a0]">for your business.</span>
              </h1>
              <p className="mx-auto mt-4 max-w-3xl text-slate-600 leading-relaxed">
                Your online identity starts with the right domain. Search for
                your preferred name, discover available extensions, explore
                registration options and find the perfect domain to make your
                brand stand out.
              </p>
              <form
                onSubmit={search}
                className="mx-auto mt-6 flex max-w-3xl flex-col gap-2 rounded-2xl border border-purple-200 bg-white p-2 shadow-lg shadow-purple-100 md:flex-row"
              >
                <div className="flex flex-1 items-center gap-2 px-3">
                  <Search className="text-purple-500" size={21} />
                  <input
                    className="min-w-0 flex-1 py-3 outline-none"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Enter your desired domain name (e.g. yourbrand.com)"
                    aria-label="Domain name"
                    minLength={2}
                    maxLength={253}
                    required
                  />
                </div>
                <button className={button} disabled={searching}>
                  {searching ? (
                    <LoaderCircle className="animate-spin" size={18} />
                  ) : (
                    <Search size={18} />
                  )}{" "}
                  Search Domains
                </button>
              </form>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {[".com", ".in", ".net", ".org", ".shop"].map((extension) => (
                  <span
                    key={extension}
                    className="rounded-full border border-purple-200 bg-white px-4 py-2 text-sm font-semibold text-[#7030a0]"
                  >
                    {extension}
                  </span>
                ))}
              </div>
            </section>
            <div className="my-8 grid gap-3 text-sm sm:grid-cols-3">
              {[
                { icon: ShieldCheck, title: "Secure registration" },
                { icon: Tags, title: "Transparent domain pricing" },
                { icon: Globe2, title: "Manage from your dashboard" },
              ].map(({ icon: Icon, title }) => (
                <div
                  key={title}
                  className="flex items-center justify-center gap-3 rounded-xl bg-white p-4 text-slate-700"
                >
                  <Icon className="text-[#7030a0]" size={20} />
                  {title}
                </div>
              ))}
            </div>
            {searched && (
              <section aria-live="polite">
                <h2 className="mb-4 text-2xl font-bold">Search results</h2>
                {searching ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-24 animate-pulse rounded-2xl bg-purple-100"
                      />
                    ))}
                  </div>
                ) : searchFailed ? (
                  <p className={card}>
                    Domain search could not be completed. Please try again
                    shortly.
                  </p>
                ) : !results.length ? (
                  <p className={card}>
                    No results found. Try another domain name.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {results.map((result) => {
                      const available =
                        result.status === "AVAILABLE" &&
                        result.liveVerified !== false &&
                        result.pricing.customerAmount != null;
                      const added = cart.some(
                        (item) => item.domainName === result.domainName,
                      );
                      return (
                        <article
                          key={result.domainName}
                          className={`${card} flex flex-wrap items-center justify-between gap-4`}
                        >
                          <div className="min-w-0">
                            <h3 className="break-all text-lg font-bold">
                              {result.unicodeDomainName || result.domainName}
                            </h3>
                            <p
                              className={`mt-1 text-sm ${available ? "text-emerald-700" : "text-slate-500"}`}
                            >
                              {available
                                ? "Available"
                                : result.status === "NOTAVAILABLE"
                                  ? "Unavailable"
                                  : result.status === "UNSUPPORTEDTLD"
                                    ? "Extension not supported"
                                    : result.status === "INVALIDDOMAINNAME"
                                      ? "Invalid domain name"
                                      : "Availability or price unconfirmed"}
                              {result.isPremium ? " · Premium" : ""}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-4">
                            <div>
                              <p className="font-bold">
                                {formatPrice(
                                  result.pricing.customerAmount,
                                  result.pricing.customerCurrency,
                                )}
                              </p>
                              <p className="text-xs text-slate-500">
                                Estimated · {result.period} year(s)
                              </p>
                              {result.renewalPricing?.customerAmount !=
                                null && (
                                <p className="text-xs text-slate-500">
                                  Renewal:{" "}
                                  {formatPrice(
                                    result.renewalPricing.customerAmount,
                                    result.renewalPricing.customerCurrency,
                                  )}
                                </p>
                              )}
                            </div>
                            <button
                              className={outline}
                              disabled={!available || added || Boolean(attempt)}
                              onClick={() => add(result)}
                            >
                              {added ? (
                                <CheckCircle2 size={17} />
                              ) : (
                                <ShoppingCart size={17} />
                              )}
                              {added ? "Added" : "Add to Cart"}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
            {cart.length > 0 && (
              <div className="sticky bottom-4 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#17152e] p-4 text-white shadow-xl">
                <span>{cart.length} domain(s) in your cart</span>
                <button className={button} onClick={() => setStage("cart")}>
                  Review Cart <ArrowRight size={18} />
                </button>
              </div>
            )}
          </>
        ) : stage === "cart" ? (
          <section>
            <h1 className="mb-6 text-3xl font-bold">Your domain cart</h1>
            <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
              <div className={card}>
                {cart.length ? (
                  cart.map((item) => (
                    <div
                      key={item.domainName}
                      className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-100 py-4 last:border-0"
                    >
                      <div>
                        <p className="font-bold break-all">{item.domainName}</p>
                        <p className="text-sm text-slate-500">
                          {item.period} year(s) · estimated
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <strong>
                          {formatPrice(
                            item.pricing.customerAmount,
                            item.pricing.customerCurrency,
                          )}
                        </strong>
                        <button
                          aria-label={`Remove ${item.domainName}`}
                          className="text-slate-500 hover:text-red-600"
                          disabled={busy || Boolean(attempt)}
                          onClick={() =>
                            updateCart(
                              cart.filter(
                                (entry) => entry.domainName !== item.domainName,
                              ),
                            )
                          }
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-600">Your cart is empty.</p>
                )}
                {!attempt && (
                  <button
                    className={`${outline} mt-4`}
                    onClick={() => setStage("search")}
                  >
                    Continue searching
                  </button>
                )}
                {orders.length > 0 && (
                  <div className="mt-5 border-t pt-4">
                    <p className="font-semibold">Submitted orders</p>
                    {orders.map((order) => (
                      <p key={order.orderId} className="mt-2 text-sm">
                        {order.domainName} · {order.status.replaceAll("_", " ")}
                      </p>
                    ))}
                  </div>
                )}
              </div>
              <aside className={card}>
                <h2 className="text-lg font-bold">Order summary</h2>
                <p className="mt-4 text-sm text-slate-600">Estimated total</p>
                <p className="text-2xl font-bold">{formatCartTotal(cart)}</p>
                <p className="mt-2 text-sm text-slate-500">
                  Final prices and availability are checked after registration.
                </p>
                {attempt ? (
                  <>
                    <p className="mt-4 text-sm text-amber-800">
                      Confirm the status of the previous purchase before
                      starting another order.
                    </p>
                    <button
                      className={`${button} mt-4 w-full`}
                      disabled={busy || !token}
                      onClick={retryAttempt}
                    >
                      Check / retry order
                    </button>
                    <button
                      className={`${outline} mt-2 w-full`}
                      onClick={() => goAdmin()}
                    >
                      Sign in to dashboard
                    </button>
                  </>
                ) : token ? (
                  <button
                    className={`${button} mt-6 w-full`}
                    disabled={busy || !cart.length}
                    onClick={prepareCheckout}
                  >
                    {busy ? "Checking availability…" : "Proceed to Checkout"}
                  </button>
                ) : (
                  <>
                    <button
                      className={`${button} mt-6 w-full`}
                      disabled={!cart.length}
                      onClick={() => {
                        beginDomainRegistration();
                        window.location.assign(DOMAIN_REGISTRATION_ENTRY);
                      }}
                    >
                      Get Started for Free
                    </button>
                    <p className="mt-4 text-center text-sm text-slate-500">
                      Already a SellersLogin vendor?
                    </p>
                    <button
                      className={`${outline} mt-2 w-full`}
                      onClick={() => goAdmin()}
                    >
                      Sign in to Dashboard
                    </button>
                  </>
                )}
              </aside>
            </div>
          </section>
        ) : stage === "checkout" ? (
          <form onSubmit={purchase}>
            <h1 className="mb-6 text-3xl font-bold">
              Complete your domain purchase
            </h1>
            <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
              <div className={card}>
                <h2 className="mb-2 text-xl font-bold">
                  Domain contact information
                </h2>
                <p className="mb-5 text-sm text-slate-500">
                  These details will be used for the domain registration.
                </p>
                <fieldset disabled={busy}>
                  <DomainContactForm contact={contact} onChange={setContact} />
                  {checkout.map((item, index) => (
                    <div
                      className="mt-6 border-t border-purple-100 pt-5"
                      key={item.result.domainName}
                    >
                      <h3 className="font-bold">{item.result.domainName}</h3>
                      <label className="my-3 block text-sm">
                        Registration period{" "}
                        <select
                          className="ml-2 rounded-lg border border-slate-300 p-2"
                          value={item.quote.period}
                          disabled={item.result.isPremium || busy}
                          onChange={(event) =>
                            void changePeriod(index, Number(event.target.value))
                          }
                        >
                          {Array.from(
                            new Set([
                              item.quote.period,
                              ...(item.catalogue.registrationPeriods || []),
                            ]),
                          )
                            .sort((a, b) => a - b)
                            .map((period) => (
                              <option key={period} value={period}>
                                {period} year(s)
                              </option>
                            ))}
                        </select>
                      </label>
                      <DomainAttributes
                        catalogue={item.catalogue}
                        values={item.attributes}
                        onChange={(attributes) =>
                          setCheckout((previous) =>
                            previous.map((entry, i) =>
                              i === index ? { ...entry, attributes } : entry,
                            ),
                          )
                        }
                      />
                      {(item.result.isDocumentRequired ||
                        item.catalogue.capabilities?.mayRequireDocument) && (
                        <p className="mt-3 text-sm text-amber-800">
                          Verification documents may be required in your domain
                          panel.
                        </p>
                      )}
                      {item.catalogue.capabilities?.requiresTrustee && (
                        <p className="mt-3 text-sm text-amber-800">
                          This domain requires support confirmation for local
                          contact service.
                        </p>
                      )}
                    </div>
                  ))}
                </fieldset>
              </div>
              <aside className={`${card} lg:sticky lg:top-24`}>
                <h2 className="text-xl font-bold">Order summary</h2>
                {checkout.map((item) => (
                  <div
                    key={item.result.domainName}
                    className="flex justify-between gap-2 border-b border-purple-100 py-3 text-sm"
                  >
                    <span className="break-all">{item.result.domainName}</span>
                    <strong className="shrink-0">
                      {format(item.quote.pricing.customerAmount)}
                    </strong>
                  </div>
                ))}
                <div className="my-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Required credits</span>
                    <strong>{format(required)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Available balance</span>
                    <strong>{format(wallet?.availableCredits)}</strong>
                  </div>
                  {shortfall > 0 && (
                    <div className="flex justify-between text-amber-800">
                      <span>Additional credits</span>
                      <strong>{format(shortfall)}</strong>
                    </div>
                  )}
                </div>
                {shortfall > 0 && (
                  <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                    Add the missing credits from your vendor dashboard before
                    purchasing.
                  </p>
                )}
                <button
                  className={`${button} mt-4 w-full`}
                  disabled={
                    busy ||
                    checkout.some(
                      (item) =>
                        item.catalogue.capabilities?.requiresTrustee ||
                        item.quote.pricing.customerAmount == null,
                    )
                  }
                  onClick={(event) => {
                    if (shortfall > 0) {
                      event.preventDefault();
                      void refreshCredits();
                    }
                  }}
                >
                  {busy ? (
                    <LoaderCircle className="animate-spin" size={18} />
                  ) : null}
                  Confirm Purchase
                </button>
                <button
                  type="button"
                  className={`${outline} mt-2 w-full`}
                  disabled={busy}
                  onClick={() => setStage("cart")}
                >
                  Back to cart
                </button>
              </aside>
            </div>
          </form>
        ) : (
          <section className={`${card} mx-auto max-w-xl text-center`}>
            <CheckCircle2 className="mx-auto mb-4 text-emerald-600" size={56} />
            <h1 className="text-3xl font-bold">
              {orders.length &&
              orders.every((order) => order.status === "COMPLETED")
                ? "Domain purchase successful!"
                : "Domain order submitted"}
            </h1>
            <p className="mt-3 text-slate-600">
              Sign in to your vendor dashboard and open the domain panel from
              the sidebar to manage your orders.
            </p>
            <div className="my-6 space-y-3 text-left">
              {orders.map((order) => (
                <div
                  key={order.orderId}
                  className="rounded-xl bg-purple-50 p-4"
                >
                  <p className="font-bold break-all">{order.domainName}</p>
                  <p className="text-sm text-slate-600">
                    {order.status.replaceAll("_", " ")} · {format(order.amount)}
                  </p>
                  <p className="break-all text-xs text-slate-500">
                    Order: {order.orderId}
                  </p>
                </div>
              ))}
            </div>
            <button className={button} onClick={() => goAdmin()}>
              Go to Your Domain Panel <ArrowRight size={18} />
            </button>
          </section>
        )}
      </main>
      <footer className="border-t border-[#e8def1] bg-white text-[#17152e]">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xl font-bold"
            >
              <Image src="/brand.svg" width={36} height={36} alt="" />{" "}
              SellersLogin
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-600">
              Find a domain for your business and manage your online presence
              with SellersLogin.
            </p>
          </div>
          <nav aria-label="Domain services" className="space-y-3 text-sm">
            <h2 className="font-semibold">Domains</h2>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setStage("search");
                window.scrollTo({ top: 0, behavior: "instant" });
              }}
              className="block text-slate-600 hover:text-[#7030a0]"
            >
              Search domains
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => goAdmin()}
              className="block text-slate-600 hover:text-[#7030a0]"
            >
              Manage your domains
            </button>
            <Link
              href="/"
              className="block text-slate-600 hover:text-[#7030a0]"
            >
              SellersLogin home
            </Link>
          </nav>
          <nav aria-label="Support and company" className="space-y-3 text-sm">
            <h2 className="font-semibold">Company & Support</h2>
            <Link
              href="/about"
              className="block text-slate-600 hover:text-[#7030a0]"
            >
              About SellersLogin
            </Link>
            <Link
              href="/contact"
              className="block text-slate-600 hover:text-[#7030a0]"
            >
              Contact us
            </Link>
            <Link
              href="/resources/faq"
              className="block text-slate-600 hover:text-[#7030a0]"
            >
              FAQs
            </Link>
          </nav>
          <nav aria-label="Legal" className="space-y-3 text-sm">
            <h2 className="font-semibold">Legal</h2>
            <Link
              href="/terms"
              className="block text-slate-600 hover:text-[#7030a0]"
            >
              Terms & Conditions
            </Link>
            <Link
              href="/privacy"
              className="block text-slate-600 hover:text-[#7030a0]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/grievance"
              className="block text-slate-600 hover:text-[#7030a0]"
            >
              Grievance & Support
            </Link>
          </nav>
        </div>
        <div className="border-t border-purple-100 px-5 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} SellersLogin. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
