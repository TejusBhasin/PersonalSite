import { Navigate, useParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { TOOLS } from "@/lib/tools";
import PageShell from "@/components/site/PageShell";
import UnitConverter from "@/components/tools/UnitConverter";
import ScientificCalculator from "@/components/tools/ScientificCalculator";
import GpaCalculator from "@/components/tools/GpaCalculator";
import TextAnalyzer from "@/components/tools/TextAnalyzer";
import MarkdownEditor from "@/components/tools/MarkdownEditor";
import JsonFormatter from "@/components/tools/JsonFormatter";
import RegexTester from "@/components/tools/RegexTester";
import EncoderDecoder from "@/components/tools/EncoderDecoder";
import HashGenerator from "@/components/tools/HashGenerator";
import Flashcards from "@/components/tools/Flashcards";
import FocusTimer from "@/components/tools/FocusTimer";
import TypingTest from "@/components/tools/TypingTest";
import ColorStudio from "@/components/tools/ColorStudio";
import QrGenerator from "@/components/tools/QrGenerator";
import PasswordGenerator from "@/components/tools/PasswordGenerator";

const COMPONENTS = {
  "unit-converter": UnitConverter,
  calculator: ScientificCalculator,
  gpa: GpaCalculator,
  "text-analyzer": TextAnalyzer,
  "markdown-editor": MarkdownEditor,
  "json-formatter": JsonFormatter,
  "regex-tester": RegexTester,
  encoder: EncoderDecoder,
  hash: HashGenerator,
  flashcards: Flashcards,
  "focus-timer": FocusTimer,
  typing: TypingTest,
  "color-studio": ColorStudio,
  qr: QrGenerator,
  password: PasswordGenerator,
};

export default function Tool() {
  const { toolId } = useParams();
  const tool = TOOLS.find((t) => t.id === toolId);
  if (!tool) return <Navigate to="/tools" replace />;

  const Component = COMPONENTS[tool.id];

  return (
    <PageShell
      eyebrow={tool.category}
      title={tool.name}
      lede={tool.description}
      actions={
        <Link to="/tools" className="btn-outline">
          <ArrowLeft className="h-3.5 w-3.5" />
          All tools
        </Link>
      }
    >
      <Component />
    </PageShell>
  );
}