import { useRef, useState } from "react";
import axios from "axios";
import { LINKS } from "./content";

const EMPTY = { name: "", email: "", subject: "", message: "" };

export function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState<"ready" | "sending" | "sent">("ready");
  const [problem, setProblem] = useState("");
  const done = useRef<HTMLParagraphElement>(null);

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  // Goes through the site's own inquiry endpoint, so it reaches the BackCAPS inbox and the admin dashboard.
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setProblem("");
    try {
      await axios.post("/inquiry", {
        name: form.name,
        email: form.email,
        message: `For Muhammad Hassaan, from his portfolio\nSubject: ${form.subject}\n\n${form.message}`,
      });
      setState("sent");
      setForm(EMPTY);
      requestAnimationFrame(() => done.current?.focus());
    } catch (error: any) {
      setState("ready");
      setProblem(
        error.response?.status === 422 ? error.response.data.message
          : error.response?.status === 419 ? "This page has been open for a while. Copy your message, refresh the page and send it again."
            : `That didn't send. Try again, or email ${LINKS.email}.`,
      );
    }
  };

  return (
    <section id="contact" data-stop="contact" className="hr-stop hr-contact">
      <div className="hr-copy">
        <h2>Let's work together</h2>
        <p className="hr-lead">That's the road so far. If you need a technical co-founder, a hands-on COO, an engineer or a research collaborator, write to me.</p>
        <ul className="hr-ways">
          <li><span>Email</span><a href={LINKS.mailto}>{LINKS.email}</a></li>
          <li><span>LinkedIn</span><a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">linkedin.com/in/hassaan712</a></li>
          <li><span>GitHub</span><a href={LINKS.github} target="_blank" rel="noopener noreferrer">github.com/HassaanAwan786</a></li>
          <li><span>CUST</span><a href={LINKS.faculty} target="_blank" rel="noopener noreferrer">Faculty profile</a></li>
          <li><span>Based in</span>Islamabad, Pakistan</li>
        </ul>
      </div>

      <div className="hr-form">
        {state === "sent" ? (
          <div>
            <p className="hr-sent" ref={done} tabIndex={-1}>Message sent. Thank you, I'll reply by email.</p>
            <button className="hr-link" onClick={() => setState("ready")}>Send another</button>
          </div>
        ) : (
          <form onSubmit={send}>
            <label>Name<input name="name" autoComplete="name" maxLength={255} required value={form.name} onChange={set} /></label>
            <label>Email<input name="email" type="email" autoComplete="email" maxLength={255} required value={form.email} onChange={set} /></label>
            <label>Subject<input name="subject" maxLength={200} required value={form.subject} onChange={set} /></label>
            <label>Message<textarea name="message" rows={4} maxLength={9000} required value={form.message} onChange={set} /></label>
            {problem && <p className="hr-problem" role="alert">{problem}</p>}
            <button className="hr-sign" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send message"}</button>
          </form>
        )}
      </div>
    </section>
  );
}
