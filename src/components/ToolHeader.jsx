import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import "./ToolWorkspace.css";

export default function ToolHeader({ icon: Icon, tone, title, children }) {
  return (
    <header className="tool-header">
      <Link className="tool-back" to="/app"><ArrowLeft size={16} /> Back to dashboard</Link>
      <div className="tool-heading">
        <span className={`tool-symbol tool-symbol-${tone}`}><Icon size={23} /></span>
        <div><h1>{title}</h1><p>{children}</p></div>
      </div>
    </header>
  );
}
