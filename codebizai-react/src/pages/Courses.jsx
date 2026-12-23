import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { auth } from "../firebase";
import { getCourses, getMyCourses } from "../services/api";
import { buyCourse } from "../services/payments";

const SAMPLE = [
  ["“No, fixed price.”", "“This cloth keeps its shape after washing. Please feel it. Shall I also show you one at a lower price?”"],
  ["“Okay, take ₹100 off.”", "“For one piece, this is my best price. If you take two, I can take ₹100 off the bill.”"],
  ["“Then go to the other shop.”", "“No problem, please compare. I can keep this one aside for you until evening.”"],
];

const STEPS = [
  ["Choose a course", "Pick what you need first and create an account."],
  ["Pay online", "Pay by UPI, card or net banking through Razorpay."],
  ["Read and try", "Your lessons open right away. Try one task with your next customer."],
];

const FAQ = [
  ["Who are these courses for?", "Anyone who sells: shop owners and staff, people who sell from home, online resellers, tailors, beauticians, repair workers, freelancers and sales staff. You do not need any marketing experience. If you do not sell anything yet, these courses may not help you."],
  ["Are there videos?", "No. The courses are short lessons to read in simple English, with ready-to-use lines, examples and tasks. You can read them on your phone or print them."],
  ["How long are the lessons?", "Short. Each lesson takes a minute or two to read, and ends with one task to try in your own work. The practice is the main part."],
  ["Will my sales go up?", "We cannot promise that. Results depend on your products, prices, location and how often you practise. You get clear methods to try and a way to check what works."],
  ["Can I open my course again later?", "Yes. Log in with the same account on any phone or computer."],
];

const PART_NAMES = { counter: "Selling at the counter", social: "WhatsApp and Instagram selling", tools: "Seller tools" };

function Courses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [paymentsEnabled, setPaymentsEnabled] = useState(true);
  const [user, setUser] = useState(null);
  const [opens, setOpens] = useState([]);
  const [buying, setBuying] = useState("");
  const [message, setMessage] = useState(null);
  const [loadError, setLoadError] = useState("");
  const messageRef = useRef(null);

  // The Buy buttons are far down on a phone, so bring the result into view.
  useEffect(() => {
    if (message) messageRef.current?.scrollIntoView({ block: "center" });
  }, [message]);


  useEffect(() => {
    getCourses()
      .then((data) => {
        setCourses(data.courses);
        setPaymentsEnabled(data.paymentsEnabled);
      })
      .catch(() => setLoadError("Courses could not load. Please refresh the page."));
  }, []);

  useEffect(
    () =>
      onAuthStateChanged(auth, (current) => {
        setUser(current);
        if (current) {
          getMyCourses().then((data) => setOpens(data.opens)).catch(() => setOpens([]));
        } else {
          setOpens([]);
        }
      }),
    []
  );

  const onBuy = async (id) => {
    if (!user) {
      navigate("/signup", { state: { from: "/courses" } });
      return;
    }

    setBuying(id);
    setMessage(null);

    try {
      const result = await buyCourse(id);

      if (result) {
        setMessage({ type: "success", text: `Payment successful. ${result.course.name} is open now.`, part: courses.find((course) => course.id === id)?.opens[0] });
        setOpens((await getMyCourses()).opens);
      }
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setBuying("");
    }
  };

  return (
    <div className="min-h-screen bg-ink text-white">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="max-w-2xl">
          <h1 className="text-3xl md:text-5xl font-bold">Learn to sell more, face to face and on WhatsApp</h1>
          <p className="text-muted mt-4 text-lg">
            Short sales and marketing courses in simple English. Read one short lesson,
            then try it with your next customer.
          </p>
          <a href="#free-lesson" className="btn-ghost inline-block mt-6">Read the free lesson</a>
        </div>

        {opens.length > 0 && (
          <section className="panel p-6 mt-8">
            <h2 className="text-xl font-bold">My courses</h2>
            <div className="flex flex-wrap gap-3 mt-4">
              {opens.map((part) => (
                <Link key={part} to={`/courses/${part}`} className="btn-ghost">
                  {PART_NAMES[part]}
                </Link>
              ))}
            </div>
          </section>
        )}

        {message && (
          <p
            ref={messageRef}
            role="status"
            className={`mt-8 rounded-xl px-5 py-4 ${
              message.type === "success" ? "bg-green-600/20 text-green-300" : "bg-red-600/20 text-red-300"
            }`}
          >
            {message.text}
            {message.type === "success" && message.part && (
              <Link to={`/courses/${message.part}`} className="block mt-2 underline font-semibold">
                Start reading
              </Link>
            )}
          </p>
        )}

        {!courses.length && !loadError && (
          <p className="text-muted mt-8" role="status">Loading courses. The first time can take up to a minute.</p>
        )}
        {loadError && <p className="text-red-400 mt-8">{loadError}</p>}
        {!paymentsEnabled && <p className="text-yellow-300 mt-8">Ordering opens soon. You can read the free lesson below now.</p>}

        <div className="grid lg:grid-cols-3 gap-5 mt-10">
          {courses.map((course) => {
            const owned = course.opens.every((part) => opens.includes(part));

            return (
              <article key={course.id} className="rounded-3xl p-6 border border-line bg-card flex flex-col">
                <h2 className="text-xl font-bold">{course.name}</h2>
                <p className="mt-3 text-4xl font-extrabold">₹{course.price}</p>
                <p className="mt-3 text-muted">{course.text}</p>
                <ul className="mt-5 space-y-2 text-white/80 flex-1">
                  {course.points.map((point) => (
                    <li key={point}>✓ {point}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => onBuy(course.id)}
                  disabled={owned || !paymentsEnabled || Boolean(buying)}
                  className="btn-primary mt-6"
                >
                  {owned ? "You have this" : buying === course.id ? "Opening payment..." : paymentsEnabled ? `Buy for ₹${course.price}` : "Opens soon"}
                </button>
              </article>
            );
          })}
        </div>

        <section className="mt-16">
          <h2 className="text-2xl md:text-4xl font-bold">How it works</h2>
          <ol className="grid md:grid-cols-3 gap-5 mt-6">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="panel p-6">
                <h3 className="text-lg font-bold">{i + 1}. {title}</h3>
                <p className="mt-2 text-muted leading-7">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="free-lesson" className="mt-16 scroll-mt-24">
          <h2 className="text-2xl md:text-4xl font-bold">Free lesson: “Give me a lower price”</h2>
          <p className="text-muted mt-4 max-w-2xl leading-7">
            A quick discount teaches customers to ask every time. First show the value. Then, if
            you must give something, get something back.
          </p>
          <div className="mt-6 space-y-3">
            {SAMPLE.map(([dont, say]) => (
              <div key={dont} className="panel grid md:grid-cols-[1fr_1.6fr] overflow-hidden">
                <p className="p-5 bg-pink/10"><strong className="block text-pink">Don't say</strong>{dont}</p>
                <p className="p-5"><strong className="block text-neon">Say</strong>{say}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 max-w-2xl leading-7">
            <strong>Try it today:</strong> choose one line and use it with three customers. Write down
            what each one did. Only say things about your product that are true.
          </p>
        </section>

        <section className="mt-16">
          <h2 className="text-2xl md:text-4xl font-bold">Before you buy</h2>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {FAQ.map(([question, answer]) => (
              <details key={question} className="py-4">
                <summary className="cursor-pointer font-semibold text-lg">{question}</summary>
                <p className="mt-3 text-muted leading-7 max-w-3xl">{answer}</p>
              </details>
            ))}
          </div>
          <p className="text-muted text-sm mt-6">
            One payment, no monthly fee. Payments are processed by Razorpay. By buying you agree to our{" "}
            <Link to="/terms" className="underline">Terms</Link> and{" "}
            <Link to="/refund-policy" className="underline">Refund Policy</Link>.
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Courses;
