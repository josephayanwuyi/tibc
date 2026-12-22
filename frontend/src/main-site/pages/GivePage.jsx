import { useState } from "react";
import { Check, Copy, Lock } from "lucide-react";
import { useSiteContent } from "../../shared/context/SiteContext";
import Navbar from "../components/Navbar";
import GiveBanner from "../components/GiveBanner";
import Footer from "../components/Footer";
import { LoadingSpinner, StatusBanner } from "../../shared/components/UIPrimitives";
import giveHeroImg from "../../shared/assets/18f40310d8e1fade.png";

export default function GivePage() {
  const { site_settings: settings, giving_accounts: accounts, loading } = useSiteContent();
  const [copiedId, setCopiedId] = useState(null);
  const [frequency, setFrequency] = useState("one-time");
  const [amount, setAmount] = useState("100");
  const [designatedFund, setDesignatedFund] = useState("General Tithes & Offerings");
  const [pledgeMsg, setPledgeMsg] = useState("");

  const handleCopy = (id, value) => {
    if (!value) return;
    navigator.clipboard?.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOnlineGive = (e) => {
    e.preventDefault();
    setPledgeMsg(
      `Thank you! To complete your ${frequency === "monthly" ? "monthly recurring" : "one-time"} gift of ₦${amount || "0"} to ${designatedFund}, please use one of the verified church bank transfer details above or contact ${settings?.email || "our church office"}.`
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8f6] text-[#221a17]">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative bg-[#140c0a] px-5 py-20 sm:px-8 lg:px-20 lg:py-28 overflow-hidden">
          <img
            src={giveHeroImg}
            alt="Fellowship gathering"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#000000e6] via-[#000000b3] to-[#00000070]" />
          <div className="relative mx-auto max-w-[1280px] lg:px-16">
            <h1 className="font-display text-[44px] leading-[48px] sm:text-[56px] sm:leading-[60px] uppercase text-white">
              GIVE WITH A
              <br />
              GENEROUS HEART
            </h1>
            <p className="mt-4 max-w-[520px] text-[16px] leading-[25px] text-[#feede9]">
              Your generosity fuels the mission of our church and strengthens care for families across our church.
            </p>
          </div>
        </section>

        {/* Scripture Quote */}
        <section className="bg-[#fff8f6] px-5 pt-14 pb-8 text-center sm:px-8">
          <div className="mx-auto max-w-[680px]">
            <p className="font-display text-[36px] text-[#7e331d]">&ldquo;</p>
            <blockquote className="mt-2 text-[18px] italic leading-[28px] text-[#221a17]">
              {settings?.giving_quote ||
                "Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion, for God loves a cheerful giver."}
            </blockquote>
            <p className="mt-3 font-display text-[14px] tracking-[1px] uppercase text-[#221a17]">
              {settings?.giving_quote_ref || "— 2 CORINTHIANS 9:7"}
            </p>
          </div>
        </section>

        {/* Account Details */}
        <section className="bg-[#fff8f6] px-5 py-10 sm:px-8 lg:px-20">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-10 lg:px-16">
            <div className="text-center">
              <h2 className="font-display text-[36px] uppercase text-[#221a17]">ACCOUNT DETAILS</h2>
              <p className="mt-2 text-[15px] text-[#55433e]">
                Give directly via bank transfer or use the giving calculator below.
              </p>
            </div>

            {loading ? (
              <LoadingSpinner label="Loading account details..." />
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {accounts.map((acc) => {
                  const copyTarget = acc.account_number || acc.zelle_email;
                  const isCopied = copiedId === acc.id;
                  return (
                    <article
                      key={acc.id}
                      className="flex flex-col justify-between gap-6 rounded-[8px] border border-[#dbc1ba] bg-white p-7"
                    >
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-[#7e331d]">
                          {acc.fund_category}
                        </p>
                        <h3 className="mt-1 font-display text-[24px] uppercase text-[#221a17]">
                          {acc.title}
                        </h3>
                        <p className="mt-2 text-[14px] leading-[21px] text-[#55433e]">
                          {acc.description}
                        </p>
                      </div>

                      <div className="flex flex-col gap-2 border-t border-[#dbc1ba] pt-4 text-[13px]">
                        {acc.bank_name && (
                          <div className="flex justify-between">
                            <span className="text-[#55433e]">Bank</span>
                            <span className="font-semibold text-[#221a17]">{acc.bank_name}</span>
                          </div>
                        )}
                        {acc.routing_or_code && (
                          <div className="flex justify-between">
                            <span className="text-[#55433e]">Code / Routing</span>
                            <span className="font-semibold text-[#221a17]">{acc.routing_or_code}</span>
                          </div>
                        )}
                        {acc.account_number && (
                          <div className="flex justify-between">
                            <span className="text-[#55433e]">Account</span>
                            <span className="font-semibold text-[#221a17]">{acc.account_number}</span>
                          </div>
                        )}
                        {acc.zelle_email && (
                          <div className="flex justify-between">
                            <span className="text-[#55433e]">Email</span>
                            <span className="font-semibold text-[#221a17]">{acc.zelle_email}</span>
                          </div>
                        )}
                        {acc.payable_to && (
                          <div className="flex justify-between">
                            <span className="text-[#55433e]">Payable To</span>
                            <span className="font-semibold text-[#221a17]">{acc.payable_to}</span>
                          </div>
                        )}
                        {acc.tax_id && (
                          <div className="flex justify-between">
                            <span className="text-[#55433e]">Reg. ID</span>
                            <span className="font-semibold text-[#221a17]">{acc.tax_id}</span>
                          </div>
                        )}
                      </div>

                      {copyTarget && (
                        <button
                          type="button"
                          onClick={() => handleCopy(acc.id, copyTarget)}
                          className="inline-flex items-center justify-center gap-2 rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-4 py-2.5 text-[13px] font-semibold text-[#221a17] hover:bg-[#fff1ed]"
                        >
                          {isCopied ? (
                            <>
                              <Check className="size-4 text-[#48695f]" />
                              <span>Copied {copyTarget}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="size-4 text-[#7e331d]" />
                              <span>
                                {acc.account_number ? "Copy Account Number" : "Copy Giving Email"}
                              </span>
                            </>
                          )}
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            {/* Simple Online Giving Card */}
            <div className="grid grid-cols-1 gap-8 rounded-[8px] border border-[#dbc1ba] bg-white p-6 sm:p-10 lg:grid-cols-12">
              <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-[#7e331d]">
                    GIVE ONLINE
                  </p>
                  <h3 className="mt-1 font-display text-[30px] uppercase text-[#221a17]">
                    SIMPLE, SECURE ONLINE GIVING
                  </h3>
                  <p className="mt-3 text-[15px] leading-[24px] text-[#55433e]">
                    Select a one-time gift or monthly offering pledge below to view transfer instructions for your designated fund.
                  </p>
                </div>
                <p className="inline-flex items-center gap-2 text-[12px] text-[#55433e]">
                  <Lock className="size-4 text-[#48695f]" />
                  <span>Direct church verification · Zero middleman fees</span>
                </p>
              </div>

              <form onSubmit={handleOnlineGive} className="lg:col-span-7 flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFrequency("one-time")}
                    className={`rounded-[4px] border py-2.5 text-[13px] font-semibold ${
                      frequency === "one-time"
                        ? "border-[#7e331d] bg-[#7e331d] text-white"
                        : "border-[#dbc1ba] bg-[#fff8f6] text-[#221a17]"
                    }`}
                  >
                    One-Time Gift
                  </button>
                  <button
                    type="button"
                    onClick={() => setFrequency("monthly")}
                    className={`rounded-[4px] border py-2.5 text-[13px] font-semibold ${
                      frequency === "monthly"
                        ? "border-[#7e331d] bg-[#7e331d] text-white"
                        : "border-[#dbc1ba] bg-[#fff8f6] text-[#221a17]"
                    }`}
                  >
                    Monthly Recurring
                  </button>
                </div>

                <div>
                  <span className="block text-[12px] font-semibold text-[#221a17] mb-1.5">
                    Select Amount
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {["5000", "10000", "50000", "100000"].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setAmount(val)}
                        className={`rounded-[4px] border py-2 text-[13px] font-semibold ${
                          amount === val
                            ? "border-[#7e331d] bg-[#7e331d] text-white"
                            : "border-[#dbc1ba] bg-[#fff8f6] text-[#221a17]"
                        }`}
                      >
                        ₦{val}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#221a17] mb-1.5">
                      Amount
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3.5 py-2.5 text-[14px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#221a17] mb-1.5">
                      Designated Fund
                    </label>
                    <select
                      value={designatedFund}
                      onChange={(e) => setDesignatedFund(e.target.value)}
                      className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3.5 py-2.5 text-[14px]"
                    >
                      <option>General Tithes &amp; Offerings</option>
                      <option>Benevolence Fund</option>
                      <option>Missions &amp; Outreach</option>
                    </select>
                  </div>
                </div>

                {pledgeMsg && (
                  <StatusBanner
                    type="success"
                    message={pledgeMsg}
                    onDismiss={() => setPledgeMsg("")}
                  />
                )}

                <button
                  type="submit"
                  className="rounded-[4px] bg-[#7e331d] px-6 py-3 text-[14px] font-semibold text-white hover:bg-[#682816]"
                >
                  Give Now →
                </button>
              </form>
            </div>
          </div>
        </section>

        <GiveBanner />
      </main>

      <Footer />
    </div>
  );
}
