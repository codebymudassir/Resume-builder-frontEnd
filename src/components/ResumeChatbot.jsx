import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, Sparkles, Loader2, FileText, Briefcase, Square } from "lucide-react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { streamResumeChat } from "../utils/streamResumeChat.js";

// Shown before the model's reasoning trace starts arriving. Cycling past the
// end used to leave the bubble frozen on "Almost done..." for the whole wait.
const FALLBACK_STAGES = [
  "Thinking...",
  "Reading your details...",
  "Planning the layout...",
  "Writing your summary...",
  "Structuring experience...",
  "Polishing bullet points...",
  "Almost done...",
];
const FALLBACK_STAGE_MS = 6000;

// Only the tail of the reasoning trace is shown — the early part is about
// reading the prompt and the user isn't waiting for that.
const REASONING_TAIL_CHARS = 260;

const ResumeChatbot = ({ onUpdateResume, currentResume, onLoadingChange, disabled = false, active = true }) => {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [reasoning, setReasoning] = useState("");
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "assistant",
      text: "Tell me about your experience and the role you want. I can help build your resume, sharpen your summary, or improve a specific section.",
    },
  ]);

  const { token } = useSelector((state) => state.auth);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  const scrollToBottom = () => {
    const container = messagesEndRef.current;
    if (container) container.scrollTop = container.scrollHeight;
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, active, isLoading]);

  // Don't leave a request running (and a spinner spinning) after unmount.
  useEffect(() => () => abortRef.current?.abort(), []);

  const handleSend = async () => {
    if (!input.trim() || isLoading || disabled) return;

    // 1. Add User Message to Chat
    const userMsg = { id: Date.now(), role: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);

    const originalInput = input; // Store input for API call
    setInput(""); // Clear input field
    setIsLoading(true);
    onLoadingChange?.(true);
    setReasoning("");
    setElapsedSeconds(0);
    const ticker = setInterval(() => setElapsedSeconds((e) => e + 1), 1000);

    // Lets the user start a fresh request over a previous one that is stuck.
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const aiResponse = await streamResumeChat({
        userMessage: originalInput,
        currentResume,
        token,
        signal: controller.signal,
        onReasoning: (delta) =>
          setReasoning((prev) => (prev + delta).slice(-REASONING_TAIL_CHARS)),
      });

      // 2. Add AI Text Response to Chat
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: aiResponse.message, // This will be the specific text or the success message
        },
      ]);

      // 3. Logic: If it contained Resume Data, update the form
      if (aiResponse.responseType === "resume_update" && aiResponse.resumeData) {
        await onUpdateResume(aiResponse.resumeData);
        toast.success("Resume updated successfully!");
      }
    } catch (error) {
      if (error.name === "AbortError") {
        setMessages(prev => [...prev, { id: Date.now(), role: "assistant", text: "Generation stopped. Your resume has not been changed." }]);
        return;
      }

      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: error.message || "Sorry, something went wrong. Please try again.",
        },
      ]);
      toast.error("Failed to process request");
    } finally {
      clearInterval(ticker);
      setIsLoading(false);
      setReasoning("");
      onLoadingChange?.(false);
    }
  };

  const stageText = FALLBACK_STAGES[
    Math.min(Math.floor(elapsedSeconds * 1000 / FALLBACK_STAGE_MS), FALLBACK_STAGES.length - 1)
  ];


  const suggestions = [
    { icon: FileText, title: "Build my resume", text: "Help me build a resume. My target role is [role]. My experience includes [experience], and my key skills are [skills]." },
    { icon: Sparkles, title: "Refine my summary", text: "Improve my professional summary using the experience in my resume. Keep it concise and focused on my strengths." },
    { icon: Briefcase, title: "Strengthen experience", text: "Improve my experience bullet points with clear action verbs. Keep all facts accurate and do not invent metrics." },
  ];

  return (
    <div className="resume-assistant">
      <div className="assistant-heading">
        <span className="assistant-avatar"><Bot size={24} /></span>
        <div><h3>Your writing partner</h3><p>A little guidance. A stronger resume.</p></div>
      </div>
      <div className="assistant-context"><FileText size={15} /><span>Working on <strong>{currentResume.title || "your resume"}</strong></span></div>
      <div className="assistant-messages" ref={messagesEndRef} role="log" aria-live="polite" aria-label="Conversation with resume assistant">
        {messages.map(msg => (
          <div key={msg.id} className={`assistant-message assistant-message-${msg.role}`}>
            <span className="assistant-message-author">{msg.role === "user" ? "You" : "Resume assistant"}</span>
            <div>{msg.text}</div>
          </div>
        ))}
        {messages.length === 1 && <div className="assistant-suggestions">
          <p>CHOOSE A STARTING POINT</p>
          {suggestions.map(({ icon: Icon, title, text }) => <button key={title} disabled={disabled} onClick={() => { setInput(text); inputRef.current?.focus(); }}><Icon size={17} /><span>{title}</span><span className="assistant-suggestion-plus">+</span></button>)}
        </div>}
        {isLoading && <div className="assistant-progress" role="status">
          <Loader2 size={17} className="animate-spin" /><div><strong>{reasoning ? "Building your resume..." : stageText}</strong><p>{elapsedSeconds > 40 ? "Still working. Longer resumes may take a little more time." : "Reviewing your request and preparing your update."}</p></div><span>{elapsedSeconds}s</span>
        </div>}
      </div>
      <div className="assistant-composer">
        <label htmlFor="resume-assistant-input" className="sr-only">Message your resume assistant</label>
        <textarea id="resume-assistant-input" ref={inputRef} rows={4} value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); handleSend(); } }} placeholder="Describe your experience, or tell me what to improve..." disabled={isLoading || disabled} />
        <div className="assistant-composer-bottom"><span>Shift + Enter for a new line</span>
          {isLoading ? <button className="builder-button" onClick={() => abortRef.current?.abort()}><Square size={14} /> Stop</button> : <button className="builder-button builder-button-primary" onClick={handleSend} disabled={disabled || !input.trim()}><Send size={15} /> Send</button>}
        </div>
      </div>
      <p className="assistant-note">Review AI suggestions for accuracy, then save your changes.</p>
    </div>
  );
};

export default ResumeChatbot;
