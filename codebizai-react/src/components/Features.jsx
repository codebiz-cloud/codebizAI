import { Link } from "react-router-dom";

const STEPS = [
  { emoji: "📸", title: "Snap", text: "Click a photo of your thrift fit, sneakers, art, cake, phone case — anything." },
  { emoji: "✨", title: "AI does the rest", text: "Title, price idea, caption, hashtags and a designed Story card in seconds." },
  { emoji: "🚀", title: "Post & get DMs", text: "Download the Story, share on Instagram or WhatsApp, and start taking orders." },
];

const FEATURES = [
  { emoji: "📱", title: "Story-ready designs", text: "1080×1920 cards with your photo, price tag and “DM to order” — made for Instagram." },
  { emoji: "🗣️", title: "Your language", text: "Telugu, Hindi, English, Tamil, Kannada, Malayalam, Marathi and Bengali." },
  { emoji: "💬", title: "WhatsApp ready", text: "Status and broadcast messages with one-tap share." },
  { emoji: "💸", title: "Price ideas", text: "A fair price range so you don't undersell your stuff." },
  { emoji: "❓", title: "Answers for buyers", text: "Ready replies for the questions every buyer asks in DMs." },
  { emoji: "🤝", title: "AI side-hustle coach", text: "Chat about what to sell, how to grow your page and get more orders." },
];

function Features() {
  return (
    <>
      <section id="how" className="px-4 md:px-6 py-20 border-t border-line">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-center">
            From photo to post in <span className="text-gradient">30 seconds</span>
          </h2>

          <div className="mt-12 grid md:grid-cols-3 gap-5">
            {STEPS.map((step, i) => (
              <div key={step.title} className="panel p-7">
                <div className="flex items-center justify-between">
                  <span className="text-4xl">{step.emoji}</span>
                  <span className="font-display text-5xl font-bold text-line">0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
                <p className="mt-2 text-muted leading-7">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 md:px-6 py-20 border-t border-line">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-center">Everything a side hustle needs</h2>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="panel p-6 hover:border-violet/60 transition">
                <span className="text-3xl">{f.emoji}</span>
                <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
                <p className="mt-2 text-muted leading-7">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 md:px-6 pb-24">
        <div className="max-w-4xl mx-auto rounded-[2rem] brand-gradient p-10 md:p-14 text-center">
          <h2 className="text-3xl md:text-5xl font-bold">Your first sale starts with one photo.</h2>
          <p className="mt-4 text-white/80 text-lg">Free to start. Upgrade only when you're selling more.</p>
          <Link
            to="/signup"
            className="mt-8 inline-block rounded-2xl bg-ink px-8 py-4 font-semibold text-white hover:bg-black transition"
          >
            Start free →
          </Link>
        </div>
      </section>
    </>
  );
}

export default Features;
