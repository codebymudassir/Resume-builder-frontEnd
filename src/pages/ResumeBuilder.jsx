import { findResumeTemplate } from '../data/resumeTemplates';
import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { useReactToPrint } from "react-to-print";
import {
  Save,
  Check,
  Loader2,
  PanelLeft,
  Briefcase,
  DownloadIcon,
  EyeIcon,
  EyeOffIcon,
  FileText,
  Folder,
  GraduationCap,
  Share2Icon,
  Sparkles,
  User,
} from "lucide-react";
import PersonalInfo from "../components/PersonalInfo";
import ResumePreview from "../components/ResumePreview";
import TemplateSelector from "../components/TemplateSelector";
import ColorPicker from "../components/ColorPicker";
import ProfessionalSummary from "../components/ProfessionalSummary";
import ExperienceForm from "../components/ExperienceForm";
import EducationForm from "../components/EducationForm";
import ProjectForm from "../components/ProjectForm.jsx";
import Skills from "../components/Skills.jsx";
import ResumeChatbot from "../components/ResumeChatbot.jsx";
import "./ResumeBuilder.css";
import api from "../config/api.js";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";


const ResumeBuilder = () => {
  const { resumeId } = useParams();
  const [loading, setLoading] = useState(true);
  const [workspaceTab, setWorkspaceTab] = useState("details");
  const [mobileView, setMobileView] = useState("editor");
  const [isSaving, setIsSaving] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState(null);
  const [visibilitySaving, setVisibilitySaving] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [resumeData, setResumeData] = useState({
    _id: "",
    title: "",
    professional_summary: "",
    personal_info: {},
    experience: [],
    education: [],
    projects: [],
    skills: [],
    template: "classic",
    professionalSummary: "",
    accent_color: "#3b82f6",
    public: false,
  });

  const { token } = useSelector((state) => state.auth);
  const loadExistingResume = async () => {
    if (!token) return;
    setLoading(true);
    setLoadError(false);
    try {
      const response = await api.get(`/api/resumes/get/${resumeId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data && response.data.resume) {
        const fetchedData = response.data.resume;

        setResumeData({
          ...fetchedData,
          // FIX: Map professional_summary from backend to professionalSummary in state
          professionalSummary: fetchedData.professional_summary || "",
          personal_info: fetchedData.personal_info || {},
          experience: fetchedData.experience || [],
          education: fetchedData.education || [],
          projects: fetchedData.projects || [],
          skills: fetchedData.skills || [],
        });

        setSavedSnapshot(JSON.stringify({ ...fetchedData,
          professionalSummary: fetchedData.professional_summary || "",
          personal_info: fetchedData.personal_info || {}, experience: fetchedData.experience || [],
          education: fetchedData.education || [], projects: fetchedData.projects || [], skills: fetchedData.skills || [] }));
        document.title = fetchedData.title || "Resume Builder";
      }
    } catch (error) {
      console.error("Error loading resume:", error);
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
      }
      setLoadError(true);
      toast.error("Failed to fetch resume data");
    } finally {
      setLoading(false);
    }
  };
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [removeBackground, setRemoveBackground] = useState(false);
  const contentRef = useRef(null);
  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle: resumeData?.title || "Resume",
    pageStyle: `
      @page { size: A4; margin: 0; }
      @media print {
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          background: #ffffff !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        body * { visibility: hidden; }
        .resume-print, .resume-print * { visibility: visible; }
        .resume-print {
          position: absolute !important;
          left: 0; top: 0;
          width: 100%;
          margin: 0;
          padding: 0;
          background: #ffffff;
        }
        .no-print { display: none !important; }
      }
    `,
  });

  const sections = [
    { id: "personal", name: "Personal", icon: User },
    { id: "summary", name: "Summary", icon: FileText },
    { id: "experience", name: "Experience", icon: Briefcase },
    { id: "education", name: "Education", icon: GraduationCap },
    { id: "projects", name: "Projects", icon: Folder },
    { id: "skills", name: "Skills", icon: Sparkles },
  ];
  const activeSection = sections[activeSectionIndex];
  useEffect(() => {

    loadExistingResume();

  }, [resumeId, token]);

  const changeResumeVisibility = async () => {
    setVisibilitySaving(true);
    try {
      const formData = new FormData();
      formData.append("resumeId", resumeId);
      formData.append("resumeData", JSON.stringify({ public: !resumeData.public }));
      const { data } = await api.put('/api/resumes/update', formData, {
        headers: {
          Authorization: token, "Content-Type": "multipart/form-data"
        }
      })
      const isPublic = data.resume.public;
      setResumeData(prev => ({ ...prev, public: isPublic }));
      setSavedSnapshot(prev => prev ? JSON.stringify({ ...JSON.parse(prev), public: isPublic }) : prev);
      toast.success(data.message);

    } catch (error) {
      console.error("Error updating resume visibility:", error);
      toast.error("Failed to update resume visibility");
    } finally {
      setVisibilitySaving(false);
    }
  };

  const ShareResume = async () => {
    const url = `${window.location.origin}/view/${resumeId}`;
    try {
      if (navigator.share) await navigator.share({ url, title: resumeData.title || "My resume" });
      else { await navigator.clipboard.writeText(url); toast.success("Resume link copied"); }
    } catch (error) {
      if (error.name !== "AbortError") toast.error("Could not share the resume link");
    }
  };

  const DownloadResume = async () => {
    if (await saveResume()) setTimeout(() => handlePrint(), 150);
  };
  const saveResume = async () => {
    if (isSaving) return false;
    setIsSaving(true);
    try {
      let updatedResumeData = structuredClone(resumeData);

      // FIX: Map professionalSummary to professional_summary for backend
      updatedResumeData.professional_summary = resumeData.professionalSummary;
      delete updatedResumeData.professionalSummary; // Remove the camelCase version

      if (resumeData.personal_info.image instanceof File) {
        delete updatedResumeData.personal_info.image;
      }

      const formData = new FormData();
      formData.append("resumeId", resumeId);
      formData.append("resumeData", JSON.stringify(updatedResumeData));

      removeBackground && formData.append("removeBackground", "yes");
      resumeData.personal_info.image instanceof File && formData.append("image", resumeData.personal_info.image);

      const { data } = await api.put('/api/resumes/update', formData, {
        headers: { Authorization: token, "Content-Type": "multipart/form-data" }
      });

      // FIX: After saving, map the response back to local state format
      const saved = { ...data.resume, professionalSummary: data.resume.professional_summary || "" };
      setResumeData(saved);
      setSavedSnapshot(JSON.stringify(saved));

      toast.success(data.message);
      return true;
    } catch (error) {
      console.error("Error saving resume:", error);
      toast.error("Failed to save resume");
      return false;
    } finally {
      setIsSaving(false);
    }
  }
  const handleAiResumeUpdate = async (generatedData) => {
    setResumeData((prev) => ({
      ...prev,
      // Merge Top level fields
      professionalSummary: generatedData.professional_summary ?? prev.professionalSummary,
      skills: generatedData.skills || prev.skills,

      // Merge Nested Objects carefully
      personal_info: {
        ...prev.personal_info,
        ...generatedData.personal_info,
      },

      experience: generatedData.experience ?? prev.experience,
      education: generatedData.education ?? prev.education,
      projects: generatedData.projects ?? prev.projects,

    }));
  };




  const hasChanges = savedSnapshot !== null && JSON.stringify(resumeData) !== savedSnapshot;
  const busy = loading || loadError || isSaving || aiGenerating || visibilitySaving;

  return (
    <main className="builder-workspace">
      <header className="builder-topbar no-print">
        <div className="builder-document">
          <Link to="/app" className="builder-back" aria-label="Back to dashboard"><PanelLeft size={20} /></Link>
          <div className="min-w-0">
            <div className="builder-eyebrow">RESUME WORKSPACE</div>
            <h1>{resumeData.title || "Untitled resume"}</h1>
          </div>
        </div>
        <div className="builder-actions">
          <span className="builder-save-status" role="status">
            {isSaving ? <Loader2 size={14} className="animate-spin" /> : hasChanges ? <span className="builder-unsaved-dot" /> : <Check size={14} />}
            {loadError ? "Unable to load resume" : loading ? "Loading resume" : isSaving ? "Saving..." : hasChanges ? "Unsaved changes" : "All changes saved"}
          </span>
          <button className="builder-button" onClick={saveResume} disabled={busy}><Save size={16} /> Save changes</button>
          <button className="builder-button builder-button-primary" onClick={DownloadResume} disabled={busy}><DownloadIcon size={16} /> Export PDF</button>
        </div>
      </header>

      <div className="builder-intro no-print">
        <div><h2>Your next chapter starts here.</h2><p>Shape your story, refine the details, and make a strong first impression.</p></div>
        <div className="builder-mobile-switch" aria-label="Workspace view">
          <button aria-pressed={mobileView === "editor"} onClick={() => setMobileView("editor")}>Edit resume</button>
          <button aria-pressed={mobileView === "preview"} onClick={() => setMobileView("preview")}>Live preview</button>
        </div>
      </div>

      {loadError && <div className="builder-load-error no-print" role="alert"><span>We could not load this resume. Please try again before editing.</span><button className="builder-button" onClick={loadExistingResume}>Retry</button></div>}
      <div className="builder-grid">
        <section className={`builder-editor no-print ${mobileView !== "editor" ? "builder-mobile-hidden" : ""}`} aria-label="Resume editor">
          <div className="builder-mode-tabs" role="tablist" aria-label="Editing mode" onKeyDown={event => {
            if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
              event.preventDefault();
              const nextTab = event.key === "Home" ? "details" : event.key === "End" ? "assistant" : workspaceTab === "details" ? "assistant" : "details";
              setWorkspaceTab(nextTab);
              document.getElementById(`${nextTab}-tab`)?.focus();
            }
          }}>
            <button id="details-tab" role="tab" tabIndex={workspaceTab === "details" ? 0 : -1} aria-selected={workspaceTab === "details"} aria-controls="details-panel" onClick={() => setWorkspaceTab("details")}><FileText size={17} /> Your details</button>
            <button id="assistant-tab" role="tab" tabIndex={workspaceTab === "assistant" ? 0 : -1} aria-selected={workspaceTab === "assistant"} aria-controls="assistant-panel" onClick={() => setWorkspaceTab("assistant")}><Sparkles size={17} /> AI assistant <span className="builder-ai-badge">AI</span></button>
          </div>
          <div id="details-panel" role="tabpanel" aria-labelledby="details-tab" hidden={workspaceTab !== "details"}>
            <nav className="builder-sections" aria-label="Resume sections">
              {sections.map((section, index) => {
                const Icon = section.icon;
                return <button key={section.id} aria-current={index === activeSectionIndex ? "step" : undefined} onClick={() => setActiveSectionIndex(index)}><Icon size={17} /><span>{section.name}</span></button>;
              })}
            </nav>
            <fieldset disabled={busy} className="builder-form-content">
              {activeSection.id === "personal" && (
                <PersonalInfo
                  data={resumeData.personal_info}
                  onchange={(data) =>
                    setResumeData((prev) => ({ ...prev, personal_info: data }))
                  }
                  hidePhoto={Boolean(findResumeTemplate(resumeData.template))}
                  removeBackground={removeBackground}
                  setRemoveBackground={setRemoveBackground}
                />
              )}
              {activeSection.id == "summary" && (
                <ProfessionalSummary
                  data={resumeData.professionalSummary}
                  onChange={(data) =>
                    setResumeData((prev) => ({
                      ...prev,
                      professionalSummary: data,
                    }))
                  }
                  setResumeData={setResumeData}
                />
              )}
              {activeSection.id == "experience" && (
                <ExperienceForm
                  data={resumeData.experience}
                  onChange={(data) =>
                    setResumeData((prev) => ({
                      ...prev,
                      experience: data,
                    }))
                  }

                />
              )}
              {activeSection.id == "education" && (
                <EducationForm
                  data={resumeData.education}
                  onChange={(data) =>
                    setResumeData((prev) => ({
                      ...prev,
                      education: data,
                    }))
                  }

                />
              )}
              {activeSection.id == "projects" && (
                <ProjectForm
                  data={resumeData.projects}
                  onChange={(data) =>
                    setResumeData((prev) => ({
                      ...prev,
                      projects: data,
                    }))
                  }

                />
              )}
              {activeSection.id == "skills" && (
                <Skills
                  data={resumeData.skills}
                  onChange={(data) =>
                    setResumeData((prev) => ({
                      ...prev,
                      skills: data,
                    }))
                  }

                />
              )}


            </fieldset>
            <footer className="builder-editor-footer">
              <span>Section {activeSectionIndex + 1} of {sections.length}</span>
              <div className="flex gap-2">
                <button className="builder-button" disabled={activeSectionIndex === 0} onClick={() => setActiveSectionIndex(i => i - 1)}>Previous</button>
                <button className="builder-button builder-button-primary" disabled={busy} onClick={() => activeSectionIndex === sections.length - 1 ? saveResume() : setActiveSectionIndex(i => i + 1)}>{activeSectionIndex === sections.length - 1 ? "Save resume" : "Next section"}</button>
              </div>
            </footer>
            <div className="builder-assistant-tip"><Sparkles size={18} /><p>Need a starting point? <button onClick={() => setWorkspaceTab("assistant")}>Build with your AI assistant</button></p></div>
          </div>
          <div id="assistant-panel" role="tabpanel" aria-labelledby="assistant-tab" hidden={workspaceTab !== "assistant"}>
            <ResumeChatbot onUpdateResume={handleAiResumeUpdate} currentResume={resumeData} onLoadingChange={setAiGenerating} disabled={loading || loadError || isSaving || visibilitySaving} active={workspaceTab === "assistant"} />
          </div>
        </section>

        <section className={`builder-preview-panel ${mobileView !== "preview" ? "builder-mobile-hidden" : ""}`} aria-label="Live resume preview">
          <div className="builder-preview-toolbar no-print">
            <div><h2><EyeIcon size={17} /> Live preview</h2><p>Your changes appear as you type</p></div>
            <fieldset className="builder-preview-tools" disabled={busy}>
              <TemplateSelector SelectedTemplate={resumeData.template} onChange={template => setResumeData(prev => ({ ...prev, template }))} />
              <ColorPicker selectedColor={resumeData.accent_color} onChange={accent_color => setResumeData(prev => ({ ...prev, accent_color }))} />
            </fieldset>
          </div>
          <div className="builder-preview-canvas">
            <div className="builder-paper-caption no-print"><span>{findResumeTemplate(resumeData.template)?.name || (resumeData.template || "classic").replaceAll("-", " ")} template</span><span>Resume preview</span></div>
            <div className="resume-content-to-print resume-print builder-paper" ref={contentRef}>
              <ResumePreview data={resumeData} template={resumeData.template} accentColor={resumeData.accent_color} isLoading={loading} />
            </div>
          </div>
          <footer className="builder-preview-footer no-print">
            <div><span className="builder-visibility-icon">{resumeData.public ? <EyeIcon size={16} /> : <EyeOffIcon size={16} />}</span><p><strong>{resumeData.public ? "Public resume" : "Only you can see this"}</strong><span>{resumeData.public ? "Anyone with your link can view it." : "Make it public when you are ready to share."}</span></p></div>
            <div className="flex gap-2">
              {resumeData.public && <button className="builder-button" onClick={ShareResume}><Share2Icon size={15} /> Share</button>}
              <button className="builder-button" disabled={busy || visibilitySaving} onClick={changeResumeVisibility}>{visibilitySaving ? "Updating..." : resumeData.public ? "Make private" : "Make public"}</button>
            </div>
          </footer>
          {aiGenerating && <div className="builder-generation-status no-print" role="status"><Loader2 size={16} className="animate-spin" /> Your assistant is preparing an update. It will appear here when ready.</div>}
        </section>
      </div>
    </main>
  );
};

export default ResumeBuilder;
