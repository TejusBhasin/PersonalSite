import { ArrowUpRight, Download } from "lucide-react";

const VCF =
  "https://www.dropbox.com/scl/fi/vb09njziv6wd1blatztcc/Tejus-Bhasin.vcf?rlkey=syd87jms8g7hmpb8ii29a0q0u&st=a7qhdg09&dl=1";

// Contact as a definition list: label, value, and where it goes. One row per way in.
export default function ContactBlock({ texts }) {
  const rows = [
    {
      label: texts.contact_label_personal_email || "Personal email",
      value: "tejusbhasin17@gmail.com",
      href: "mailto:tejusbhasin17@gmail.com",
    },
    {
      label: texts.contact_label_school_email || "School email",
      value: "tejus_bhasin@horacemann.org",
      href: "mailto:tejus_bhasin@horacemann.org",
    },
    {
      label: texts.contact_label_call || "Call / text",
      value: "(914) 267-6083",
      href: "tel:9142676083",
    },
    {
      label: texts.contact_label_linkedin || "LinkedIn",
      value: "in/tejusbhasin",
      href: "https://www.linkedin.com/in/tejusbhasin/",
      external: true,
    },
    {
      label: "GitHub",
      value: "TejusBhasin",
      href: "https://github.com/TejusBhasin",
      external: true,
    },
  ];

  return (
    <div>
      <dl className="border-t border-border">
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border py-3.5 sm:grid-cols-[148px_minmax(0,1fr)_auto]"
          >
            <dt className="col-span-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:col-span-1">
              {row.label}
            </dt>
            <dd className="min-w-0">
              <a
                href={row.href}
                {...(row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="text-[14px] text-foreground underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current"
              >
                {row.value}
              </a>
            </dd>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          </div>
        ))}
      </dl>

      <a
        href={VCF}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-outline mt-6"
      >
        <Download className="h-3.5 w-3.5" />
        {texts.contact_label_save || "Save contact"}
      </a>
    </div>
  );
}