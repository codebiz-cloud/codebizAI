import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Navbar from "../components/Navbar";
import { getLessons } from "../services/api";

function Lesson({ lesson, number }) {
  return (
    <section id={`lesson-${number}`} className="scroll-mt-20 py-10 border-b border-gray-200">
      <h2 className="text-2xl md:text-3xl font-bold">{number}. {lesson.t}</h2>
      {lesson.p.map((text) => <p key={text} className="mt-4">{text}</p>)}

      {(lesson.say || []).map(([dont, say]) => (
        <div key={dont} className="mt-4 grid sm:grid-cols-[1fr_1.5fr] rounded-xl overflow-hidden">
          <p className="p-4 bg-red-100"><strong className="block">Don't say</strong>{dont}</p>
          <p className="p-4 bg-green-100"><strong className="block">Say</strong>{say}</p>
        </div>
      ))}

      <h3 className="mt-6 text-lg font-bold">Steps</h3>
      <ol className="list-decimal pl-6 mt-2 space-y-1">{lesson.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      <h3 className="mt-6 text-lg font-bold">Example</h3>
      <p className="mt-2">{lesson.ex}</p>
      {lesson.alt && (
        <>
          <h3 className="mt-6 text-lg font-bold">Home business, service or sales job</h3>
          <p className="mt-2">{lesson.alt}</p>
        </>
      )}
      <p className="mt-6 rounded-xl bg-violet-100 p-5"><strong>Your task:</strong> {lesson.task}</p>
    </section>
  );
}

function Tools({ tools }) {
  return (
    <>
      <section className="py-10 border-b border-gray-200">
        <h2 className="text-2xl md:text-3xl font-bold">30-day action plan</h2>
        <p className="mt-4">One small job a day. If you miss a day, continue from where you stopped.</p>
        <ol className="list-decimal pl-8 mt-4 space-y-2">{tools.plan.map((job) => <li key={job}>{job}</li>)}</ol>
      </section>
      <section className="py-10 border-b border-gray-200">
        <h2 className="text-2xl md:text-3xl font-bold">Customer follow-up tracker</h2>
        <p className="mt-4">Print this page or copy the columns into a notebook. Keep phone numbers private.</p>
        <div className="overflow-x-auto mt-4">
          <table className="w-full min-w-[560px] border-collapse">
            <thead><tr>{tools.tracker.map((name) => <th key={name} className="border border-gray-400 p-2 text-left">{name}</th>)}</tr></thead>
            <tbody>
              {Array.from({ length: 12 }, (_, row) => (
                <tr key={row}>{tools.tracker.map((name) => <td key={name} className="border border-gray-400 h-10" />)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="py-10">
        <h2 className="text-2xl md:text-3xl font-bold">Festival offer planner</h2>
        <p className="mt-4">Fill this in before you announce any offer. What you keep = offer price minus cost.</p>
        <table className="w-full border-collapse mt-4">
          <tbody>{tools.planner.map((name) => <tr key={name}><th className="border border-gray-400 p-2 text-left w-1/2">{name}</th><td className="border border-gray-400" /></tr>)}</tbody>
        </table>
      </section>
    </>
  );
}

function CourseReader() {
  const { part } = useParams();
  const [state, setState] = useState({ part: "", content: null, error: "" });

  useEffect(() => {
    let active = true;
    getLessons(part)
      .then((content) => active && setState({ part, content, error: "" }))
      .catch((error) => active && setState({ part, content: null, error: error.message }));
    return () => {
      active = false;
    };
  }, [part]);

  const { content, error } = state.part === part ? state : { content: null, error: "" };

  return (
    <div className="min-h-screen bg-white text-gray-900 text-[17px] leading-7">
      <div className="print:hidden"><Navbar /></div>
      <main className="max-w-3xl mx-auto px-4 md:px-6 py-10">
        <Link to="/courses" className="underline print:hidden">All courses</Link>
        {!content && !error && <p className="mt-8">Loading your lessons...</p>}
        {error && <p className="mt-8 text-red-700" role="alert">{error}</p>}
        {content && (
          <>
            <h1 className="mt-6 text-3xl md:text-5xl font-bold">{content.name || "Seller tools"}</h1>
            {content.lessons ? (
              <>
                <p className="mt-4">{content.intro}</p>
                <ol className="list-decimal pl-6 mt-4 space-y-1 print:hidden">
                  {content.lessons.map((lesson, i) => <li key={lesson.t}><a href={`#lesson-${i + 1}`} className="underline">{lesson.t}</a></li>)}
                </ol>
                {content.lessons.map((lesson, i) => <Lesson key={lesson.t} lesson={lesson} number={i + 1} />)}
              </>
            ) : (
              <Tools tools={content} />
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default CourseReader;
