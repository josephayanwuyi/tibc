import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { apiRequest } from "../../shared/lib/api";
import { useSiteContent } from "../../shared/context/SiteContext";
import Navbar from "../components/Navbar";
import GiveBanner from "../components/GiveBanner";
import Footer from "../components/Footer";
import { StatusBanner } from "../../shared/components/UIPrimitives";
import arrowRightWhite from "../../shared/assets/41d06b6581be8e19.svg";

const TOPICS = [
  "Worship with us",
  "Prayer Request",
  "Membership & Baptism",
  "General Inquiry",
];

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const { site_settings: settings } = useSiteContent();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [isConfidential, setIsConfidential] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    const t = searchParams.get("topic");
    if (t && TOPICS.includes(t)) {
      setTopic(t);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || message.trim().length < 5) {
      setStatusMsg({
        type: "error",
        message: "Please complete your name, email address, and message (at least 5 characters).",
      });
      return;
    }
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await apiRequest("/contact/", {
        method: "POST",
        body: {
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          topic,
          message: message.trim(),
          is_confidential: isConfidential,
        },
      });
      setStatusMsg({
        type: "success",
        message: res?.detail || "Thank you! Your message has been sent to the church pastor.",
      });
      setFullName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setIsConfidential(false);
    } catch (err) {
      setStatusMsg({
        type: "error",
        message: err.message || "Could not submit your message. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8f6] text-[#221a17]">
      <Navbar />

      <main className="flex-1">
        {/* Dark Header & 3 Info Cards */}
        <section className="bg-[#140c0a] px-5 pb-16 pt-12 sm:px-8 lg:px-20 lg:pb-20 lg:pt-16">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-10 lg:px-16">
            <div className="grid grid-cols-1 items-end gap-6 border-b border-[#55433e] pb-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-[12px] font-medium uppercase tracking-[1.2px] text-[#ffb5a0]">
                  CONNECT &amp; VISIT
                </p>
                <h1 className="mt-2 font-display text-[40px] leading-[44px] sm:text-[56px] sm:leading-[60px] uppercase text-[#feede9]">
                  CONTACT OUR CHURCH
                </h1>
              </div>
              <p className="lg:col-span-5 text-[16px] leading-[25px] text-[#dbc1ba]">
                Whether you are planning your first Sunday visit, sharing a prayer request, or reaching our pastor office, we are glad to connect.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-[8px] border border-[#55433e] bg-[#261e1b] p-7 text-[#feede9]">
                <MapPin className="size-5 text-[#ffb5a0]" />
                <h2 className="mt-4 font-display text-[22px] uppercase">SANCTUARY &amp; WORSHIP</h2>
                <p className="mt-2 text-[14px] leading-[22px] text-[#dbc1ba]">
                  {settings?.sanctuary_address || "No. 2 Papa Alapo, Ogbomoso, Oyo State"}
                </p>
                <p className="mt-3 text-[13px] font-semibold text-[#ffb5a0]">
                  {settings?.sunday_service_times || "Sundays · 9:00 AM & 11:00 AM"}
                </p>
              </div>

              <div className="rounded-[8px] border border-[#55433e] bg-[#261e1b] p-7 text-[#feede9]">
                <Phone className="size-5 text-[#ffb5a0]" />
                <h2 className="mt-4 font-display text-[22px] uppercase">PASTOR OFFICE</h2>
                <p className="mt-2 text-[14px] leading-[22px] text-[#dbc1ba]">
                  {settings?.phone_primary || "+234 803 555 0194"} · Papa Alapo
                  {settings?.phone_secondary && (
                    <>
                      <br />
                      {settings.phone_secondary} · Ogbegun
                    </>
                  )}
                </p>
                <p className="mt-3 text-[13px] text-[#dbc1ba]">
                  {settings?.office_hours || "Tue – Fri · 9:00 AM – 4:00 PM"}
                </p>
              </div>

              <div className="rounded-[8px] border border-[#55433e] bg-[#261e1b] p-7 text-[#feede9]">
                <Mail className="size-5 text-[#ffb5a0]" />
                <h2 className="mt-4 font-display text-[22px] uppercase">EMAIL &amp; PRAYER</h2>
                <p className="mt-2 text-[14px] leading-[22px] text-[#dbc1ba]">
                  {settings?.email || "hello@tibcogbomoso.org"}
                  <br />
                  {settings?.prayer_email || "prayer@tibcogbomoso.org"}
                </p>
                <p className="mt-3 text-[13px] text-[#dbc1ba]">Replies within one business day</p>
              </div>
            </div>
          </div>
        </section>

        {/* Form & Visitor Notes */}
        <section className="bg-[#fff8f6] px-5 py-14 sm:px-8 lg:px-20 lg:py-20">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 lg:grid-cols-12 lg:px-16">
            <div className="lg:col-span-7 rounded-[8px] border border-[#dbc1ba] bg-white p-6 sm:p-10">
              <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-[#7e331d]">
                SEND A NOTE
              </p>
              <h2 className="mt-1 font-display text-[32px] uppercase text-[#221a17]">
                WRITE TO OUR TEAM
              </h2>
              <p className="mt-2 text-[14px] leading-[22px] text-[#55433e]">
                Ask a question about visiting, request pastoral prayer or inquire about membership and baptisms.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
                {statusMsg && (
                  <StatusBanner
                    type={statusMsg.type}
                    message={statusMsg.message}
                    onDismiss={() => setStatusMsg(null)}
                  />
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#221a17] mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="David Olawale"
                      className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3.5 py-2.5 text-[14px] focus:border-[#7e331d] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#221a17] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="david@example.org"
                      className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3.5 py-2.5 text-[14px] focus:border-[#7e331d] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#221a17] mb-1.5">
                      Phone (Optional)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 803 555 0123"
                      className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3.5 py-2.5 text-[14px] focus:border-[#7e331d] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#221a17] mb-1.5">
                      Topic
                    </label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3.5 py-2.5 text-[14px] focus:border-[#7e331d] focus:outline-none"
                    >
                      {TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#221a17] mb-1.5">
                    Message
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Let us know how we can welcome or pray for you..."
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-[#fff8f6] px-3.5 py-2.5 text-[14px] focus:border-[#7e331d] focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-[13px] text-[#55433e] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isConfidential}
                    onChange={(e) => setIsConfidential(e.target.checked)}
                    className="size-4 accent-[#7e331d]"
                  />
                  <span>Keep this note confidential for our pastoral team only</span>
                </label>

                <div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-[4px] bg-[#7e331d] px-6 py-3 text-[14px] font-semibold text-white transition hover:bg-[#682816] disabled:opacity-60"
                  >
                    <span>{submitting ? "Sending..." : "Send Message"}</span>
                    <img src={arrowRightWhite} alt="" className="size-4" />
                  </button>
                </div>
              </form>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="overflow-hidden rounded-[8px] border border-[#dbc1ba] bg-white">
                <div className="h-[220px] bg-[#261e1b] flex flex-col items-center justify-center p-6 text-center text-[#feede9]">
                  <MapPin className="size-8 text-[#ffb5a0]" />
                  <p className="mt-3 font-display text-[22px] uppercase">CHURCH LOCATION</p>
                  <p className="mt-1 text-[13px] text-[#dbc1ba]">
                    {settings?.sanctuary_address || "P.O. Box 1554, Papa Alapo Area, Ogbomoso."}
                  </p>
                </div>
                <div className="p-6">
                  <h3 className="font-display text-[22px] uppercase text-[#221a17]">
                    FINDING US IN PERSON
                  </h3>
                  <p className="mt-2 text-[14px] leading-[22px] text-[#55433e]">
                    {settings?.finding_us_note ||
                      "Located along Papa Alapo in Ogbomoso. Look for our church courtyard and hospitality team."}
                  </p>
                  <a
                    href={settings?.directions_url || "https://maps.google.com"}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#7e331d] hover:underline"
                  >
                    <span>Open Directions →</span>
                  </a>
                </div>
              </div>

              <div className="rounded-[8px] border border-[#dbc1ba] bg-white p-6">
                <h3 className="font-display text-[22px] uppercase text-[#221a17]">
                  SUNDAY VISITOR NOTES
                </h3>
                <div className="mt-4 divide-y divide-[#dbc1ba] text-[14px] leading-[21px] text-[#55433e]">
                  <p className="py-3">
                    <strong className="text-[#221a17]">Transit:</strong>{" "}
                    {settings?.transit_note}
                  </p>
                  <p className="py-3">
                    <strong className="text-[#221a17]">Parking:</strong>{" "}
                    {settings?.parking_note}
                  </p>
                  <p className="py-3">
                    <strong className="text-[#221a17]">Accessibility:</strong>{" "}
                    {settings?.accessibility_note}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <GiveBanner />
      </main>

      <Footer />
    </div>
  );
}