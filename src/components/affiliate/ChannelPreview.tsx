"use client";
import { useState } from "react";
import Image from "next/image";

export function WhatsAppPreview({
  message,
  partner = false,
}: {
  message: string;
  partner?: boolean;
}) {
  const [reply, setReply] = useState("");
  const [sent, setSent] = useState("");
  const contact = partner ? "SellersLogin Partner" : "Sunday Studio";
  return (
    <div
      className="overflow-hidden rounded-2xl bg-[#efeae2] text-[#112025] text-[15px] leading-snug wrap-anywhere"
      aria-label="WhatsApp chat preview"
    >
      <div className="bg-[#075e54] text-white flex items-center gap-3 p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-teal-900 font-bold">
          {partner ? "SL" : "SS"}
        </span>
        <div className="flex-1">
          <b>{contact}</b>
          <div className="text-xs">Business account</div>
        </div>
        <svg
          aria-hidden
          width="54"
          height="24"
          viewBox="0 0 54 24"
          stroke="currentColor"
          fill="none"
          strokeWidth="1.8"
        >
          <path d="M4 3H9L11 8L8 11Q10 15 14 16L17 13L22 15V20Q16 23 8 16T4 3Z" />
          {[5, 12, 19].map((y) => (
            <circle key={y} cx="49" cy={y} r="1" fill="white" />
          ))}
        </svg>
      </div>
      <div className="p-4 space-y-3 bg-[url('/chat-pattern.svg')]">
        <div className="mx-auto w-fit rounded-lg bg-white px-3 py-1 text-xs text-slate-600 shadow-sm">
          Today
        </div>
        <div className="ml-auto max-w-[85%] w-fit bg-[#d9fdd3] rounded-xl rounded-tr-none py-2 px-3 shadow-sm">
          {partner ? "How can I set up my shop?" : "Any offers this weekend?"}
          <Ticks time="10:23" />
        </div>
        <div className="w-fit max-w-[90%] bg-white rounded-xl rounded-tl-none p-2 shadow-sm">
          {!partner && (
            <Image
              src="/collection.webp"
              width={900}
              height={300}
              alt="Weekend collection"
              className="w-full rounded-lg mb-2"
            />
          )}
          <p className="whitespace-pre-line px-1">{message}</p>
          <div className="text-right text-[11px] text-slate-500">10:24</div>
        </div>
        {sent && (
          <div className="ml-auto w-fit max-w-[85%] bg-[#d9fdd3] rounded-xl rounded-tr-none py-2 px-3 shadow-sm">
            {sent}
            <Ticks time="10:25" />
          </div>
        )}
        <form
          className="flex gap-2 items-center"
          onSubmit={(e) => {
            e.preventDefault();
            if (reply.trim()) {
              setSent(reply.trim());
              setReply("");
            }
          }}
        >
          <input
            aria-label="Preview a reply"
            placeholder="Try a reply…"
            maxLength={160}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            className="flex-1 min-w-0 bg-white rounded-full px-4 py-3 shadow-sm"
          />
          <button
            type="submit"
            aria-label="Show reply in preview"
            className="grid size-11 place-items-center rounded-full bg-[#008069] text-white"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden
            >
              <path d="M2 2l21 10-21 10 2-9 12-1-12-1z" />
            </svg>
          </button>
        </form>
        <p className="text-center text-xs text-stone-700">
          Preview only · Nothing is sent
        </p>
      </div>
    </div>
  );
}
function Ticks({ time }: { time: string }) {
  return (
    <span className="ml-3 inline-flex items-center gap-1 text-[11px] text-slate-600">
      {time}
      <svg
        width="17"
        height="12"
        stroke="#119bd3"
        strokeWidth="1.6"
        fill="none"
        aria-hidden
      >
        <path d="M1 6l4 4 8-9M6 6l4 4 7-9" />
      </svg>
    </span>
  );
}

export function ChannelPreview({
  channel,
  message,
}: {
  channel: number;
  message: string;
}) {
  if (channel === 0) return <WhatsAppPreview message={"Hi Asha! " + message} />;
  if (channel === 1)
    return (
      <div className="p-6">
        <h3 className="text-xl font-semibold">
          Your weekend offer{" "}
          <span className="text-xs font-normal rounded bg-gray-100 px-2 py-1">
            Inbox
          </span>
        </h3>
        <div className="flex items-center gap-3 py-5">
          <b className="bg-violet-100 p-3 rounded-full text-plum">SS</b>
          <div>
            <b>Sunday Studio</b>
            <p className="text-xs text-slate-600">to Asha</p>
          </div>
          <small className="ml-auto">10:24 AM</small>
        </div>
        <Image
          src="/collection.webp"
          width={900}
          height={300}
          alt="Weekend collection"
          className="w-full rounded-xl"
        />
        <p className="mt-5 whitespace-pre-line">
          Hi Asha,{"\n\n"}
          {message}
        </p>
        <p className="mt-4 text-sm text-slate-600">The Sunday Studio team</p>
      </div>
    );
  if (channel === 2)
    return (
      <div className="bg-[#172939] text-white p-7 text-center">
        <p className="text-sm text-teal-200">AI voice · Call preview</p>
        <h3 className="mt-4 text-2xl font-bold">Sunday Studio</h3>
        <div className="flex items-center gap-1 h-24" aria-hidden>
          {Array.from({ length: 42 }, (_, i) => (
            <span
              key={i}
              className="flex-1 rounded-full bg-teal-300"
              style={{
                height:
                  6 + Math.abs(Math.sin(i * 0.6) * Math.cos(i * 0.23)) * 50,
              }}
            />
          ))}
        </div>
        <div className="rounded-xl bg-white/10 text-left p-4">
          <b className="text-teal-200 text-sm">Call script</b>
          <p className="mt-2 whitespace-pre-line">
            Hi Asha, this is Sunday Studio. {message}
          </p>
        </div>
      </div>
    );
  return (
    <div>
      <div className="bg-[#14479a] text-white p-5">
        <b>Sunday Studio support</b>
        <div className="mt-1 text-xs">
          <span className="inline-block size-2 rounded-full bg-green-300" />{" "}
          Online · Live chat preview
        </div>
      </div>
      <div className="p-5">
        <p className="w-fit rounded-xl bg-slate-100 p-3">
          Any offers this weekend?
        </p>
        <p className="ml-auto mt-5 max-w-[88%] rounded-xl rounded-br-none bg-[#14479a] p-3 text-white whitespace-pre-line">
          {message}
        </p>
        <p className="mt-2 text-right text-xs text-slate-500">
          Support team · Seen
        </p>
      </div>
    </div>
  );
}
