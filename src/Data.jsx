import PatientJourney, { Patient } from "./PatientJourney";
import { useState } from "react";
import { Icon } from "./Visuals";
import { organization } from "./content";

const studies = [
  {
    title: "Individual health forecasting",
    description:
      "Researchers could build patient world models from clinical notes, lab results and medication histories. These models could help forecast how an individual’s health may change over time, such as whether a lab value is likely to rise or fall.",
    refs: [
      [
        "HealthFlux",
        "https://www.medrxiv.org/content/10.64898/2026.09.19.26363460v2",
      ],
    ],
  },
  {
    title: "Disease-specific research",
    description:
      "Hospital records can support research on specific diseases. For example, researchers studying rare disease diagnosis could trace how symptoms, lab results and imaging findings came together over time to help clinicians reach a diagnosis.",
    refs: [
      ["DeepRare", "https://www.nature.com/articles/s41586-025-10097-9"],
      ["RaDaR", "https://www.nature.com/articles/s41591-026-04765-0"],
    ],
  },
  {
    title: "Healthcare AI agents",
    description:
      "Hospital records can guide the design of realistic tasks for AI agents in simulated hospital systems. For example, an agent could find an imaging report, match it to the original order and send it to the right clinician for review.",
    refs: [
      ["HealthAdminBench", "https://github.com/som-shahlab/health-admin-bench"],
      ["HealthAgentBench", "https://microsoft.github.io/HealthAgentBench/v2/"],
      ["MedAgentBench", "https://pubmed.ncbi.nlm.nih.gov/41758153/"],
      ["PhysicianBench", "https://arxiv.org/abs/2605.02240"],
      ["CHI-Bench", "https://www.actava.ai/benchmarks/docs"],
    ],
  },
];
const inventory = [
  [
    "Clinical notes",
    "Admission assessments, physician progress notes and discharge summaries.",
    "M6 3h8l5 5v13H6zM14 3v6h5M9 12h7m-7 4h5",
  ],
  [
    "Nursing records",
    "Nursing documentation adds observations from bedside care to the physician’s account.",
    "M4 5h16v14H4zM2 12h6l2-4 4 8 2-4h6",
  ],
  [
    "Orders & medications",
    "Review requested tests and treatments alongside medication records. An order alone does not confirm delivery.",
    "M9 5H5v16h14V5h-4M9 3h6v4H9zM8 12l2 2 5-5M8 17h8",
  ],
  [
    "Laboratory results",
    "Follow test results through a hospital stay and check which results were available at each decision.",
    "M9 3h6m-5 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8",
  ],
  [
    "Medical imaging",
    "Original DICOM studies preserve visual evidence that a written interpretation may omit.",
    "M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
  ],
  [
    "Diagnostic reports",
    "Compare written findings with the relevant examination after verifying the study and report match.",
    "M5 3h14v18H5zM9 8h6m-6 4h3m-3 4h2m2 0 2 2 5-6",
  ],
  [
    "Pathology",
    "Place pathology findings alongside earlier clinical assessments and imaging to study diagnostic changes.",
    "M8 3l5 2-4 10-5-2zM10 10a5 5 0 1 1 4 9H5m6 0v2m-5 0h12",
  ],
  [
    "Surgery & procedures",
    "Operative documentation helps distinguish a planned intervention from a recorded procedure.",
    "M4 18 16 6l3 3L7 21H3zM16 6l3-3 3 3-3 3M9 13l3 3",
  ],
];

const sources = [
  ["MIMIC-IV v3.1", "https://physionet.org/content/mimiciv/3.1/"],
  ["eICU-CRD v2.0", "https://physionet.org/content/eicu-crd/2.0/"],
  [
    "MIMIC lab records",
    "https://mimic.mit.edu/docs/iv/modules/hosp/labevents.html",
  ],
  ["eICU lab records", "https://eicu.mit.edu/eicutables/lab/"],
  ["eICU notes", "https://eicu.mit.edu/eicutables/note/"],
  [
    "MIMIC lab specimens",
    "https://mimic.mit.edu/docs/iv/modules/hosp/d_labitems.html",
  ],
  ["MIMIC orders", "https://mimic.mit.edu/docs/iv/modules/hosp/poe.html"],
  [
    "MIMIC prescriptions",
    "https://mimic.mit.edu/docs/iv/modules/hosp/prescriptions.html",
  ],
  ["eICU medication orders", "https://eicu.mit.edu/eicutables/medication/"],
  ["eICU admissions", "https://eicu.mit.edu/eicutables/patient/"],
  ["eICU treatments", "https://eicu.mit.edu/eicutables/treatment/"],
];
// Hospital World, MIMIC-IV core, eICU-CRD. Only compare documented capabilities.
const coverage = [
  {
    tag: "Clinical Records",
    question: "What did clinicians observe, consider and decide?",
    rows: [
      ["Narrative admission history", true, false, false],
      ["Physician progress notes in free text", true, false, false],
      ["Written diagnostic reasoning", true, false, false],
      ["Differential diagnosis in the physician’s notes", true, false, false],
      ["Narrative treatment plans", true, false, false],
      ["Nursing documentation or bedside charts", true, true, true],
      ["Discharge summaries in free text", true, false, false],
      ["Written discharge instructions", true, false, false],
    ],
  },
  {
    tag: "Medical Imaging",
    question:
      "Can researchers compare an original scan with the clinician’s interpretation?",
    rows: [
      ["Original DICOM images", true, false, false],
      ["CT images", true, false, false],
      ["MRI images", true, false, false],
      ["Ultrasound images", true, false, false],
      ["Written imaging findings", true, false, false],
      ["Diagnostic impressions in imaging reports", true, false, false],
    ],
  },
  {
    tag: "Labs & Pathology",
    question:
      "Can a lab result be read alongside its units and reference range?",
    rows: [
      ["Laboratory test results", true, true, true],
      ["Measurement units", true, true, true],
      ["Reference ranges recorded with lab results", true, true, false],
      ["Lab specimen type in a dedicated field", true, true, false],
      ["Pathology reports", true, false, false],
    ],
  },
  {
    tag: "Orders & Treatment",
    question: "What was prescribed, at what dose and how often?",
    note: "These fields describe the prescription. Confirming that a dose was given requires an administration record.",
    rows: [
      ["Medication orders", true, true, true],
      ["Prescribed dose", true, true, true],
      ["Route of administration", true, true, true],
      ["Dosing frequency", true, true, true],
      ["Medication order time", true, true, true],
      ["Non-drug orders in an order entry table", true, true, false],
    ],
  },
  {
    tag: "Surgery & Procedures",
    question: "Can researchers compare diagnoses before and after surgery?",
    rows: [
      ["Procedure records", true, true, true],
      ["Narrative operative reports", true, false, false],
      ["Anesthesia method in the operative report", true, false, false],
      ["Paired preoperative and postoperative diagnoses", true, false, false],
    ],
  },
  {
    tag: "Patient Timeline",
    question: "Which events can be placed in sequence during a hospital stay?",
    rows: [
      ["Hospital admission and discharge times or dates", true, true, true],
      ["Time-stamped clinical events", true, true, true],
      ["Repeated lab measurements", true, true, true],
      ["Progress notes over time in free text", true, false, false],
      [
        "Surgery start and end times in the operative report",
        true,
        false,
        false,
      ],
    ],
  },
  {
    tag: "Multimodal Linkage",
    question:
      "Which records can be matched to the same patient or examination?",
    note: "Hospital World matches images to reports using the patient and examination request ID. Other pairs in this category share a patient and may come from different visits.",
    rows: [
      ["Same exam · DICOM images and report", true, false, false],
      ["Same patient · Lab results and medication orders", true, true, true],
      ["Same patient · DICOM images and lab results", true, false, false],
      [
        "Same patient · Progress notes in free text and lab results",
        true,
        false,
        false,
      ],
      [
        "Same patient · DICOM images and physician notes in free text",
        true,
        false,
        false,
      ],
      ["Same patient · Multiple imaging modalities", true, false, false],
    ],
  },
];
const filters = [
  ...coverage.map((g) => [g.tag, g.rows.length]),
  ["All categories", coverage.reduce((sum, g) => sum + g.rows.length, 0)],
];
function CoverageCell({ value }) {
  return (
    <td>
      <span className={value ? "included" : "excluded"}>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <path
            d={value ? "M3 10l4 4L17 4" : "M5 5l10 10M5 15 15 5"}
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        {value ? "Yes" : "No"}
      </span>
    </td>
  );
}
function Comparison() {
  const [selected, select] = useState(coverage[0].tag);
  const groups =
    selected === "All categories"
      ? coverage
      : coverage.filter((g) => g.tag === selected);
  return (
    <section className="data-section" id="comparison">
      <small>02 · Dataset comparison</small>
      <h2>What does each dataset include?</h2>
      <p id="coverage-scope">
        Compare Hospital World with MIMIC-IV core and eICU-CRD. A check means
        the data is available for some patients. This comparison excludes
        separate collections such as MIMIC-IV-Note and MIMIC-CXR.
      </p>
      <div
        className="coverage-tags"
        role="group"
        aria-label="Filter comparison by category"
      >
        {filters.map(([tag, count]) => (
          <button
            key={tag}
            aria-pressed={selected === tag}
            aria-controls="coverage-matrix"
            onClick={() => select(tag)}
          >
            {tag}
            <span>{count}</span>
          </button>
        ))}
      </div>
      <div className="coverage-question" aria-live="polite" aria-atomic="true">
        {groups.length === 1
          ? groups[0].question
          : "All data types by category"}
      </div>
      <table
        id="coverage-matrix"
        className="coverage-table"
        aria-label={"Data coverage by resource · " + selected}
        aria-describedby="coverage-scope"
      >
        <thead>
          <tr>
            <th scope="col">Data type</th>
            <th scope="col">Hospital World</th>
            <th scope="col">MIMIC-IV core</th>
            <th scope="col">eICU-CRD</th>
          </tr>
        </thead>
        {groups.map(({ tag: group, rows, note }) => (
          <tbody key={group}>
            {selected === "All categories" && (
              <tr>
                <th scope="rowgroup" colSpan={4}>
                  {group}
                </th>
              </tr>
            )}
            {rows.map(([label, ...cells]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {cells.map((v, i) => (
                  <CoverageCell value={v} key={i} />
                ))}
              </tr>
            ))}
            {note && (
              <tr>
                <td className="linkage-note" colSpan={4}>
                  {note}
                </td>
              </tr>
            )}
          </tbody>
        ))}
      </table>
      <div className="study-links">
        <small>Sources</small>
        {sources.map(([name, url]) => (
          <Source key={name} href={url}>
            {name}
          </Source>
        ))}
      </div>
    </section>
  );
}
function Source({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <Icon name="out" size={14} />
    </a>
  );
}
function Scale() {
  return (
    <div className="cohort-scale">
      <strong>100K+</strong>
      <span>
        Patients<small>Estimated cohort size</small>
      </span>
    </div>
  );
}

const recordNodes = [
  ["Clinical notes", 50, 8],
  ["Nursing", 21, 21],
  ["Orders", 12, 50],
  ["Lab results", 21, 79],
  ["Imaging", 79, 21],
  ["Reports", 88, 50],
  ["Pathology", 79, 79],
  ["Surgery", 50, 92],
];

const strengths = [
  [
    "Scans paired with reports",
    "Read a CT, MRI or ultrasound scan alongside the report from that exact exam.",
    [4, 5],
  ],
  [
    "Decisions in context",
    "See what physicians and nurses recorded before a change in treatment.",
    [0, 1],
  ],
  [
    "From workup to surgery",
    "Trace the workup from test orders and lab results to surgery and pathology findings.",
    [2, 3, 6, 7],
  ],
];

function selectionEvents(index, select) {
  return {
    onClick: () => select(index),
    onPointerEnter: (event) => {
      if (event.pointerType === "mouse") select(index);
    },
    onFocus: (event) => {
      if (event.currentTarget.matches(":focus-visible")) select(index);
    },
  };
}

function PatientMap({ active, select }) {
  const selected = strengths[active][2];
  return (
    <div
      className="patient-map"
      role="group"
      aria-label="Illustration of one patient. Select a record to highlight related data."
    >
      <svg viewBox="0 0 500 460" aria-hidden="true">
        <g transform="translate(250 230)">
          <defs>
            <radialGradient id="portrait-light">
              <stop stopColor="#162435" stopOpacity="0" />
              <stop offset=".82" stopColor="#40668b" stopOpacity=".12" />
              <stop offset="1" stopColor="#91cfff" stopOpacity=".2" />
            </radialGradient>
          </defs>
          <circle r="97" fill="url(#portrait-light)" stroke="#bddfff40" />
          <circle
            r="105"
            fill="none"
            stroke="#b9dcff60"
            strokeDasharray="1 6"
          />
          <g transform="scale(.595)">
            <Patient />
          </g>
        </g>
        {recordNodes.map(([label, x, y], i) => {
          const dx = x * 5 - 250,
            dy = y * 4.6 - 230,
            d = Math.hypot(dx, dy);
          const point = (r) => [250 + (dx * r) / d, 230 + (dy * r) / d];
          const [cx, cy] = point(105);
          const rotation = (Math.atan2(dy, dx) * 180) / Math.PI;
          const path = "M" + point(d - 41).join(" ") + "L" + cx + " " + cy;
          return (
            <g key={label} className={selected.includes(i) ? "is-lit" : ""}>
              <path d={path} stroke="currentColor" strokeOpacity=".48" />
              {selected.includes(i) && (
                <path
                  className="signal"
                  pathLength="1"
                  d={path}
                  stroke="currentColor"
                  strokeWidth="2"
                />
              )}
              <path
                className="link-arc"
                transform={`translate(250 230) rotate(${rotation})`}
                d="M92.7 -28.5 A97 97 0 0 1 92.7 28.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <circle
                className="link-halo"
                cx={cx}
                cy={cy}
                r="7"
                fill="currentColor"
              />
              <circle cx={cx} cy={cy} r="2.6" fill="currentColor" />
            </g>
          );
        })}
      </svg>
      {recordNodes.map(([label, x, y], i) => {
        const group = strengths.findIndex(([, , indices]) =>
          indices.includes(i),
        );
        return (
          <button
            type="button"
            aria-label={inventory[i][0]}
            aria-pressed={selected.includes(i)}
            aria-controls={`benefit-${group}`}
            {...selectionEvents(group, select)}
            key={label}
            className={selected.includes(i) ? "is-lit" : ""}
            style={{ left: x + "%", top: y + "%" }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={inventory[i][2]} />
            </svg>
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function DataPreview() {
  const [active, setActive] = useState(0);
  return (
    <div className="patient-split">
      <PatientMap active={active} select={setActive} />
      <div className="data-strengths">
        <h3>Our data</h3>
        <Scale />
        <div role="group" aria-label="Highlight linked records">
          {strengths.map(([title, description], i) => (
            <button
              key={title}
              aria-pressed={active === i}
              type="button"
              id={`benefit-${i}`}
              {...selectionEvents(i, setActive)}
            >
              <strong>{title}</strong>
              <span>{description}</span>
            </button>
          ))}
        </div>
        <a className="preview-compare" href="./data/#comparison">
          Compare with MIMIC-IV core and eICU-CRD{" "}
          <Icon name="arrow" size={16} />
        </a>
      </div>
    </div>
  );
}

export default function DataPage() {
  return (
    <div className="data-page">
      <div className="data-top">
        <div className="lead">
          <span className="eyebrow">Hospital World</span>
          <h1>Real-world Data</h1>
          <p>
            Study a hospital stay from admission to discharge. Bring physicians’
            notes and nursing records into the same timeline as orders, test
            results, original images and reports.
          </p>
        </div>
        <Scale />
      </div>
      <section className="data-section" id="coverage">
        <small>01 · Data coverage</small>
        <h2>What’s in the patient record?</h2>
        <p>
          Follow one hospital stay as notes, orders, images and reports become
          part of the patient’s record.
        </p>
        <PatientJourney items={inventory} />
      </section>
      <Comparison />
      <section className="data-section" id="research-uses">
        <small>03 · Research applications</small>
        <h2>How can researchers use the data?</h2>
        <p>
          Researchers can use hospital records to forecast patient trajectories,
          investigate specific diseases and test agents on hospital workflows.
        </p>
        {studies.map(({ title, description, refs }, i) => (
          <div className="study-row" key={title}>
            <h3>
              <small>0{i + 1}</small>
              {title}
            </h3>
            <div>
              <p>{description}</p>
              <div className="study-links">
                <span>Related work</span>
                {refs.map(([label, url]) => (
                  <Source key={url} href={url}>
                    {label}
                  </Source>
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>
      <section className="data-section access-section" id="collaboration">
        <small>04 · Collaboration &amp; permitted use</small>
        <h2>Propose a research collaboration</h2>
        <p>
          Send a short, non-sensitive outline of your question, the data types
          you need and the outcome you want to measure. We can discuss
          feasibility before any request for access.
        </p>
        <div className="boundaries">
          <div>
            <h3>Define the cohort</h3>
            <p>
              Agree on inclusion criteria, required documents and time windows.
              Check missing records and image–report linkage before deciding
              whether a study is feasible.
            </p>
          </div>
          <div>
            <h3>Agree on access</h3>
            <p>
              Data use requires separate authorization. Define who may
              participate, what they may access, where analysis may run and when
              working copies must be deleted.
            </p>
          </div>
          <div>
            <h3>Protect patient privacy</h3>
            <p>
              No patient records are available for download here. Keep records
              and identifiers out of email and GitHub. Agree on output review
              before sharing results. Do not attempt re-identification.
            </p>
          </div>
        </div>
        <div className="actions">
          <a
            className="button primary"
            href="mailto:rongshengwang@link.cuhk.edu.cn?subject=Hospital%20World%20research%20collaboration"
          >
            Discuss a study <Icon name="out" size={16} />
          </a>
          <a className="button" href={organization}>
            GitHub <Icon name="github" size={16} />
          </a>
        </div>
      </section>
    </div>
  );
}
