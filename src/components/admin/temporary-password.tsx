"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { ADMIN_STRINGS } from "@/constants/index";
import { Button, Modal } from "./ui";

export function TemporaryPasswordModal({ title, password, onClose }: { title: string; password: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  return (
    <Modal open onClose={onClose} title={title} footer={<Button variant="primary" onClick={onClose}>{ADMIN_STRINGS.PEOPLE.DONE}</Button>}>
      <p className="text-sm" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.PEOPLE.TEMP_PASSWORD}</p>
      <div className="mt-4 flex items-center gap-2 rounded-xl border px-3 py-2.5" style={{ borderColor: "var(--card-border)", backgroundColor: "var(--card-bg)" }}>
        <code className="min-w-0 flex-1 truncate text-sm font-semibold">{password}</code>
        <Button size="sm" icon={copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} onClick={() => void navigator.clipboard.writeText(password).then(() => setCopied(true))}>
          {copied ? ADMIN_STRINGS.PEOPLE.COPIED : ADMIN_STRINGS.PEOPLE.COPY}
        </Button>
      </div>
    </Modal>
  );
}
