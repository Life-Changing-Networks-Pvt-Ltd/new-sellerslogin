"use client";
import { Sticker } from "./Doodle";
import { useState } from "react";

export const items = ["Cloud bag", "Sun cap", "Olive shades"];
export const rates = [1499, 599, 899];
export const cash = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const action =
  "rounded-xl bg-plum text-white font-semibold py-3 px-5 hover:bg-ink cursor-pointer";
export function Photo({ i, classes }: { i: number; classes: string }) {
  return (
    <div
      role="img"
      aria-label={items[i]}
      className={
        "aspect-square bg-[url('/collection.webp')] bg-size-[300%_100%] " +
        classes
      }
      style={{ backgroundPosition: i * 50 + "% center" }}
    />
  );
}
export function Picker({ i, pick }: { i: number; pick: (n: number) => void }) {
  return (
    <div className="flex gap-3">
      {items.map((item, n) => (
        <button
          key={item}
          aria-label={item}
          aria-pressed={i === n}
          onClick={() => pick(n)}
          className="cursor-pointer rounded-xl aria-pressed:ring-2 ring-offset-2 ring-brand hover:-translate-y-1 transition"
        >
          <Photo i={n} classes="size-12 rounded-xl" />
        </button>
      ))}
    </div>
  );
}
export function ShopDemo() {
  const [i, pick] = useState(0);
  const [cart, set] = useState([0, 0, 0]);
  const count = cart.reduce((a, b) => a + b, 0);
  return (
    <div
      className="mx-auto w-full max-w-[570px] rounded-[36px] p-5 sm:p-10 transition-colors"
      style={{ backgroundColor: ["#f1e3ff", "#f8f1ff", "#ebd8ff"][i] }}
    >
      <div className="rounded-3xl bg-white shadow-xl shadow-purple-950/10 p-5 sm:p-7">
        <div className="flex justify-between items-center mb-5">
          <b className="font-serif text-2xl italic tracking-tight">
            Sunday Studio
          </b>
          <span className="text-xs font-medium bg-slate-100 rounded-full px-3 py-2">
            Demo shop
          </span>
        </div>
        <div className="flex gap-4 sm:gap-7 items-center">
          <Photo i={i} classes="w-[48%] rounded-2xl" />
          <div>
            <p className="uppercase text-[10px] font-bold tracking-widest text-plum">
              Weekend edit
            </p>
            <h2 className="mt-2 text-xl sm:text-3xl tracking-tight font-bold">
              {items[i]}
            </h2>
            <p className="mt-1 text-slate-600">{cash(rates[i])}</p>
            <button
              className={action + " mt-4 text-sm px-3"}
              onClick={() => set(cart.map((v, n) => v + Number(i === n)))}
            >
              Add to bag
            </button>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-between gap-3 flex-wrap">
          <Picker i={i} pick={pick} />
          <button
            disabled={!count}
            className="text-sm text-slate-500 underline cursor-pointer disabled:invisible"
            onClick={() => set([0, 0, 0])}
          >
            Clear bag
          </button>
        </div>
      </div>
      <div
        className="mx-2 mt-4 rounded-2xl bg-plum text-white px-5 py-4 flex justify-between"
        aria-live="polite"
      >
        <span>
          Bag · {count} {count === 1 ? "item" : "items"}
        </span>
        <strong>{cash(cart.reduce((a, v, n) => a + v * rates[n], 0))}</strong>
      </div>
    </div>
  );
}

const steps = ["Name your store", "Choose a product", "Try a sale"];
export function Launch() {
  const [step, go] = useState(0);
  const [name, edit] = useState("Sunday Studio");
  const [i, pick] = useState(1);
  const [done, finish] = useState(false);
  return (
    <section id="steps" className="bg-mist text-ink px-5 py-16 sm:py-20">
      <div className="mx-auto max-w-[1100px] grid gap-10 lg:grid-cols-2 items-center">
        <div>
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight">
            <Sticker icon="rocket" classes="size-24 align-middle mr-4" />
            How it works
          </h2>
          <p className="text-plum mt-4 mb-7">
            Run a practice sale in three steps.
          </p>
          {steps.map((s, n) => (
            <button
              key={s}
              aria-pressed={step === n}
              onClick={() => {
                go(n);
                finish(false);
              }}
              className="w-full flex items-center gap-4 text-lg font-semibold text-left rounded-xl p-4 aria-pressed:bg-white cursor-pointer hover:bg-lilac"
            >
              <span
                className={
                  "rounded-full grid size-10 place-items-center " +
                  (step === n ? "bg-plum text-white" : "bg-lilac")
                }
              >
                0{n + 1}
              </span>
              {s}
              <Sticker
                icon={(["store", "tag", "wallet"] as const)[n]}
                classes="size-14 ml-auto"
              />
            </button>
          ))}
        </div>
        <div className="bg-lilac p-4 sm:p-8 rounded-3xl text-[#201a34]">
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <p className="text-xs uppercase font-semibold tracking-widest text-plum">
              {done ? "Sample sale complete" : "Step " + (step + 1) + " of 3"}
            </p>
            <div className="flex items-center gap-5 my-6 border-b border-dashed border-slate-300 pb-6">
              <Photo i={i} classes="w-24 shrink-0 rounded-xl" />
              <div className="min-w-0">
                <strong className="block text-xl break-all">
                  {name.trim() || "My store"}
                </strong>
                {items[i]} · {cash(rates[i])}
              </div>
            </div>
            {step === 0 ? (
              <label>
                Store name
                <input
                  className="block mt-2 border border-slate-300 rounded-lg p-3 w-full"
                  maxLength={28}
                  value={name}
                  onChange={(e) => edit(e.target.value)}
                />
              </label>
            ) : step === 1 ? (
              <Picker i={i} pick={pick} />
            ) : (
              <p role="status" className="bg-mist text-plum p-4 rounded-xl">
                {done
                  ? "✓ Order #1001 · Paid · " + cash(rates[i])
                  : "1 item · No real payment will be taken."}
              </p>
            )}
            {done ? (
              <div className="mt-6 flex items-center gap-4 flex-wrap">
                <a
                  className={action}
                  href="https://sellerslogin.com/vendor/registration"
                >
                  Create your store
                </a>
                <button
                  className="underline cursor-pointer"
                  onClick={() => {
                    finish(false);
                    go(0);
                  }}
                >
                  Try again
                </button>
              </div>
            ) : (
              <button
                className={action + " w-full mt-6"}
                onClick={() => (step === 2 ? finish(true) : go(step + 1))}
              >
                {["Choose product →", "Review order →", "Simulate sale"][step]}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
