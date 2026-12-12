import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Cpu, Radio, RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { findBoard } from "@/lib/picoit/boards";
import BoardPicker from "@/components/picoit/BoardPicker";
import BuildMode from "@/components/picoit/BuildMode";
import PayloadFields from "@/components/picoit/PayloadFields";
import { buildOfflinePayload } from "@/lib/picoit/offlineBuild";
import OsTargets from "@/components/picoit/OsTargets";
import PicoChat from "@/components/picoit/PicoChat";
import FlashSteps from "@/components/picoit/FlashSteps";
import FieldGuide from "@/components/picoit/FieldGuide";

export default function PicoIt() {
  const [boardId, setBoardId] = useState("pico2-w");
  const [mode, setMode] = useState("offline");
  const [os, setOs] = useState("windows");
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);

  const board = findBoard(boardId);

  const chooseBoard = (id) => {
    setBoardId(id);
    if (!findBoard(id).wifi) setMode("offline");
  };

  const generate = async (text) => {
    const request = text.trim();
    if (!request || busy) return;
    const history = messages
      .filter((message) => message.text)
      .slice(-6)
      .map((message) => ({ role: message.role, content: message.text }));

    setMessages((prev) => [...prev, { role: "user", text: request }]);
    setBusy(true);
    try {
      const response = await base44.functions.invoke("picoBuild", {
        board: board.id,
        mode,
        os,
        request,
        history,
      });
      const data = response?.data ?? response;
      if (!data || data.error) throw new Error(data?.error || "The build failed.");
      setMessages((prev) => [...prev, { role: "assistant", text: data.summary, result: data }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: error.message || "The build failed.", failed: true },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const generateOffline = (fields) => {
    const result = buildOfflinePayload(fields, board);
    const preview = fields.message.trim().split("\n")[0].slice(0, 120);
    setMessages((prev) => [
      ...prev,
      { role: "user", text: `Offline payload: ${preview}` },
      { role: "assistant", text: result.summary, result },
    ]);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Tejus Bhasin
          </Link>
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-foreground" />
            <span className="text-[15px] font-bold tracking-tight text-foreground">PicoIt</span>
            <span className="hidden text-[10px] uppercase tracking-[0.16em] text-muted-foreground sm:inline">
              HID payload studio
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-6 sm:py-12">
        <div className="mb-8 max-w-2xl">
          <p className="eyebrow">Raspberry Pi Pico · CircuitPython</p>
          <h1 className="display mt-4 text-[clamp(2.4rem,7vw,4.5rem)] text-foreground">PicoIt</h1>
          <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground sm:text-[15px]">
            Pick a build type, your board and the machine it plugs into, then describe the job. PicoIt
            writes the CircuitPython that runs on boot: an offline payload baked into code.py with every
            timing knob at the top, or a WiFi build that fetches its payload from a URL.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="pill cursor-default !px-4 !py-2 text-[10px]">
              <Cpu className="h-3 w-3" />
              Pico · Pico W · Pico 2 · Pico 2 W
            </span>
            <span className="pill cursor-default !px-4 !py-2 text-[10px]">
              <Radio className="h-3 w-3" />
              USB HID over BOOTSEL flash
            </span>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-8">
          <div className="space-y-4">
            <BuildMode value={mode} onChange={setMode} board={board} />
            <BoardPicker value={boardId} onChange={chooseBoard} />
            <OsTargets value={os} onChange={setOs} />
            <FlashSteps board={board} />
          </div>

          <div className="space-y-4">
            {mode === "offline" && <PayloadFields onGenerate={generateOffline} busy={busy} />}
            <PicoChat
              messages={messages}
              busy={busy}
              onSend={generate}
              board={board}
              os={os}
              mode={mode}
            />
          </div>
        </div>

        <FieldGuide board={board} />

        <p className="mt-8 flex items-center gap-2 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
          <RefreshCw className="h-3 w-3" />
          Board catalogue and CircuitPython notes refresh automatically every two weeks
        </p>
      </main>
    </div>
  );
}