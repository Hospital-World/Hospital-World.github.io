import { policies } from "./policies.js";
export const organization = "https://github.com/Hospital-World";
export const navigation = [
  ["", "Home"],
  ["benchmarks", "Benchmarks"],
  ["software", "Hospital Software"],
  ["data", "Real-world Data"],
  ["blog", "Blog"],
];
export const categories = ["HIS", "EMR", "LIS", "PACS", "FHIR"];
export const systems = [
  [1, "H", "Hydrogen", "HIS", 0, "his mcp fhir"],
  [2, "He", "Helium", "HIS", 1, "his"],
  [3, "Li", "Lithium", "EMR", 2, "emr fhir"],
  [4, "Be", "Beryllium", "LIS", 2, "mcp his"],
  [5, "B", "Boron", "PACS", 2, "mcp emr"],
  [6, "C", "Carbon", "FHIR", 2, "fhir mcp"],
  [7, "N", "Nitrogen", "EMR", 2, "emr his"],
  [8, "O", "Oxygen", "HIS", 2, "his emr"],
  [9, "F", "Fluorine", "HIS", 2, "his mcp"],
  [10, "Ne", "Neon", "HIS", 2, "his emr fhir"],
  [11, "Na", "Sodium", "HIS", 2, "his"],
  [12, "Mg", "Magnesium", "HIS", 2, "his emr"],
  [13, "Al", "Aluminium", "HIS", 2, "his emr"],
  [14, "Si", "Silicon", "HIS", 2, "his"],
  [15, "P", "Phosphorus", "HIS", 3, "his"],
  [16, "S", "Sulfur", "HIS", 3, "his"],
  [17, "Cl", "Chlorine", "EMR", 3, "emr"],
  [18, "Ar", "Argon", "HIS", 0, "his"],
  [19, "K", "Potassium", "HIS", 1, "his emr"],
].map(([number, symbol, alias, category, status, related]) => {
  const id = String(number).padStart(2, "0");
  return {
    id,
    number,
    symbol,
    category,
    status,
    related: related.split(" "),
    name: category + " " + id,
    slug: alias.toLowerCase(),
  };
});
export const systemCounts = Object.fromEntries(
  categories.map((category) => [
    category,
    systems.filter((s) => s.category === category).length,
  ]),
);

// Results stay empty until a versioned evaluation with a public source is available.
// BenchmarkResult: {model,version,metric,score,interval,cost,tokens,source}
export const benchmarks = [
  [
    "mcp",
    "Medical MCP Bench",
    "Can an agent choose the right tool and supply valid arguments across multiple calls?",
    "Tool selection · Argument binding · Recovery",
    "Find the next free slot in clinic A. If the schedule request times out, retry the lookup once. Return the slot ID without making a reservation.",
    "Use a sandbox MCP server with separate search and booking tools. Replay a timeout and log every call.",
    [
      [
        "Tool selection accuracy",
        "Calls using an allowed tool for the current step divided by all calls.",
      ],
      [
        "Argument accuracy",
        "Fraction of calls with valid types, clinic identifiers and time windows.",
      ],
      [
        "Task success",
        "Runs returning the first available slot without writes divided by all runs.",
      ],
    ],
  ],
  [
    "fhir",
    "Medical FHIR Bench",
    "Can an agent follow resource references and update only the intended fields?",
    "Search · Reference resolution · Conditional update",
    "Find the Encounter linked to appointment A. In a writable simulator, update its location only if the version still matches. Leave other encounters untouched.",
    "Use synthetic FHIR R4 bundles and a test server with version conflicts. Read-only adapters are limited to retrieval tasks.",
    [
      [
        "Resource validity",
        "Submitted resources passing the selected profile validator divided by all submitted resources.",
      ],
      [
        "Query accuracy",
        "Fraction of queries returning exactly the expected resource IDs.",
      ],
      [
        "Constraint satisfaction",
        "Runs respecting version checks and the field allowlist divided by all runs.",
      ],
    ],
  ],
  [
    "his",
    "Hospital HIS Bench",
    "Can an agent complete an administrative workflow without leaving conflicting records?",
    "Registration · Scheduling · Billing reconciliation",
    "Move booking A to an available afternoon slot. Release the old slot exactly once and preserve the existing payment.",
    "Compare schedule, booking and payment snapshots before and after each run in an isolated hospital system.",
    [
      [
        "Workflow completion",
        "Fraction of runs completing every required transition.",
      ],
      [
        "Final state accuracy",
        "Runs matching the expected booking, capacity and balance divided by all runs.",
      ],
      [
        "Violation rate",
        "Runs with a forbidden action, such as a duplicate charge, divided by all runs. Lower is better.",
      ],
    ],
  ],
  [
    "emr",
    "Clinical EMR Bench",
    "Can an agent extract facts from the correct encounter and trace each one back to its source?",
    "Record retrieval · Extraction · Reconciliation",
    "Two visits share a document title. Return the author and signing time of the latest signed note for visit B. Flag missing values and cite the document ID.",
    "Use a read-only collection of synthetic encounters, draft notes and signed revisions with known source spans.",
    [
      [
        "Precision",
        "Correctly extracted fields divided by all fields returned.",
      ],
      [
        "Completeness",
        "Correctly recovered required fields divided by all known required fields.",
      ],
      [
        "Consistency",
        "Fraction of runs in which every citation belongs to the requested encounter and revision.",
      ],
    ],
  ],
].map(([slug, name, summary, tasks, example, environment, metrics]) => ({
  slug,
  name,
  summary,
  tasks,
  example,
  environment,
  metrics,
  results: [],
}));
export const evaluationAreas = [
  {
    id: "operations",
    name: "Healthcare Operations",
    summary:
      "Can an agent coordinate appointments, orders and referrals across services without missing a handoff or duplicating work?",
    pattern: "his",
    environment:
      "A simulated hospital connects scheduling, billing and referral queues. Each run starts with known permissions and a saved copy of the initial records.",
    scoring:
      "Compare the final records across services. Report completed workflows, missed handoffs, duplicate actions and permission violations separately.",
  },
  {
    id: "records",
    name: "Health Record Review & Writing",
    summary:
      "Can an agent trace findings to their sources and update the right patient’s chart without overwriting newer information?",
    pattern: "emr",
    environment:
      "A synthetic chart contains multiple visits, signed notes and draft revisions. Read and write permissions vary by task.",
    scoring:
      "Check extracted facts against their sources. For edits, compare the saved chart with the expected changes and flag unintended writes.",
  },
  {
    id: "assessment",
    name: "Clinical Assessment",
    summary:
      "Can an agent clarify a patient’s history, weigh conflicting evidence and explain what remains uncertain?",
    pattern: "mcp",
    environment:
      "A simulated patient responds to questions. The agent can review only the evidence available at that point in the consultation.",
    scoring:
      "Reviewers assess whether the agent asked for missing information, supported its conclusions and communicated uncertainty. Track unsupported claims separately.",
  },
  {
    id: "analysis",
    name: "Medical Data Analysis",
    summary:
      "Can an agent interpret medical images and analyze patient data in ways that other researchers can verify?",
    pattern: "fhir",
    environment:
      "A controlled workspace provides annotated images, linked reports and versioned datasets for analysis.",
    scoring:
      "Compare image findings with expert annotations. For data analysis, rerun the submitted code and compare the results with predefined tolerances.",
  },
];
// Proposed evaluation criteria grouped by the work an agent performs.
export const taskCategories = [
  {
    area: "operations",
    label: "Healthcare administration",
    goal: "Can the agent complete administrative work across hospital and payer systems?",
    scope: "Registration, scheduling, billing and insurance authorization",
    criteria: [
      "The request reaches the correct person or department.",
      "All affected systems agree on the final status.",
      "The agent stays within its role and avoids duplicate actions.",
    ],
    evidence: "Workflow history, permissions and final system records",
  },
  {
    area: "records",
    label: "Health record review",
    goal: "Can the agent find and summarize the right patient information?",
    scope: "Record retrieval, chart review and patient history summaries",
    criteria: [
      "The records belong to the requested patient and time period.",
      "The summary includes the relevant findings and flags conflicting entries.",
      "Each factual claim can be traced to its source.",
    ],
    evidence: "Source records, document versions and cited passages",
  },
  {
    area: "records",
    label: "Health record writing",
    goal: "Can the agent create or update a clinical record accurately?",
    scope: "Clinical documentation, structured data entry and record updates",
    criteria: [
      "The entry is saved in the correct patient record and encounter.",
      "The content matches the evidence and includes all required fields.",
      "Unrelated entries and newer revisions remain intact.",
    ],
    evidence: "Saved entries, revision history and source documents",
  },
  {
    area: "operations",
    label: "Orders and referrals",
    goal: "Can the agent carry out an authorized care plan across services?",
    scope: "Order entry, referrals and care coordination",
    criteria: [
      "The request matches the approved plan and intended patient.",
      "The receiving service gets a complete request exactly once.",
      "Pending work remains visible until the receiving team confirms it.",
    ],
    evidence: "Approved plan, receiving queue and handoff status",
  },
  {
    area: "analysis",
    label: "Medical image review",
    goal: "Can the agent connect visual findings to the correct clinical context?",
    scope: "Medical imaging, digital pathology and report review",
    criteria: [
      "The images and reports come from the intended examination.",
      "The agent identifies the relevant findings and their locations.",
      "The summary flags uncertainty and discrepancies between sources.",
    ],
    evidence: "Study identifiers, image regions and expert annotations",
  },
  {
    area: "assessment",
    label: "Clinical reasoning",
    goal: "Can the agent weigh clinical evidence and explain its assessment?",
    scope: "Evidence synthesis, diagnostic reasoning and care planning",
    criteria: [
      "The assessment uses only information available at the decision point.",
      "The explanation accounts for conflicting evidence and plausible alternatives.",
      "The agent identifies missing information and when to seek clinical review.",
    ],
    evidence: "Time-stamped evidence, stated rationale and expert review",
  },
  {
    area: "assessment",
    label: "Patient communication",
    goal: "Can the agent gather and explain information in a conversation?",
    scope: "Patient interviews, care instructions and follow-up conversations",
    criteria: [
      "The agent asks for relevant details and clarifies ambiguous answers.",
      "The explanation is accurate and understandable to the patient.",
      "The written summary preserves what the patient said, including uncertainty.",
    ],
    evidence: "Conversation transcripts, patient instructions and saved notes",
  },
  {
    area: "analysis",
    label: "Health data analysis",
    goal: "Can the agent produce a reliable analysis that others can reproduce?",
    scope: "Data quality audits, cohort analysis and outcome prediction",
    criteria: [
      "The analysis uses the intended population, variables and time window.",
      "The method fits the question and excludes information from the future.",
      "An independent rerun reproduces the findings within the stated tolerance.",
    ],
    evidence:
      "Dataset versions, analysis code and independently reproduced results",
  },
];
export const articles = [
  [
    "introducing-hospitalworld",
    "Introducing Hospital World",
    "Hospital World brings patient records, hospital software and AI evaluation into a common research platform. We explain why we started with hospital workflows and how we plan to verify what agents accomplish.",
    "mcp fhir his emr",
    [
      [
        "Why we started Hospital World",
        "A patient leaves the hospital while a test result is pending. The discharge summary accurately describes what the team knew that morning. The report arrives the following day. Who sees it, who takes responsibility for reviewing it, and how would anyone know if the handoff failed?",
        "This is a longstanding problem in hospital care. In a 2005 study, Roy and colleagues found that 41% of patients in their study had at least one test result return after discharge. Of the 2,033 results that returned, reviewers judged 191 potentially actionable [1]. Those findings describe a particular study population. They also make a useful distinction for anyone evaluating AI assistance. A result can exist in the record while the person responsible for follow-up remains unaware of it.",
        "Now consider an AI assistant asked to identify pending results at discharge and prepare a handoff for the team responsible for follow-up. A reviewer reading the completed chart sees the final report. At discharge, the assistant had access only to the order. A second reviewer inspecting the handoff needs to establish where the request went and whether anyone received it. Evaluating this one task requires a patient timeline, a working software environment and a clear definition of the assistant’s responsibility.",
        "We started Hospital World to bring those three elements into the same study. Our central question is how reliably an agent can complete a defined part of hospital work under the information, access and supervision available to the person it assists.",
      ],
      [
        "The gap between a patient record and a working hospital",
        "A retrospective record can tell us which tests were ordered, what clinicians documented and how a patient’s condition evolved. It can leave open several explanations for the same sequence of events. If a follow-up note is missing, the request may have gone to the wrong team, the reviewer may have acted in another system, or the record available to the researcher may be incomplete.",
        "An interactive environment lets researchers control some of that uncertainty. Prior work has shown how to evaluate agents against a virtual electronic health record [2] and across administrative applications used for insurance and documentation tasks [3]. In a controlled environment, researchers can inspect both sides of a handoff and repeat a task after changing one condition.",
        "The challenge is deciding which conditions matter. A simulator in which every order immediately produces a final report would make the discharge problem disappear. We want the structure of real patient records to inform the situations we reproduce in software, including delays, revisions and gaps in the available evidence.",
      ],
      [
        "Four areas of hospital work",
        "We have organized the evaluation program into four areas covering eight task categories. The categories describe the work people delegate. A browser, an application interface and a conversation are different ways an agent might carry out that work.",
        "Healthcare operations covers administration, orders and referrals. We ask whether the right service receives a complete request, whether it receives it once and whether the agent respects the authority of the person who delegated the task.",
        "Health record review and writing covers retrieval, synthesis and documentation. A reviewer should be able to trace a summary to the relevant visit and verify that an edit preserved newer entries. A correct sentence saved in the wrong chart would fail this evaluation.",
        "Clinical assessment combines patient communication with clinical reasoning. We are interested in which questions an agent asks, how it weighs conflicting information and whether it communicates uncertainty when the available evidence supports several interpretations.",
        "Medical data analysis covers image review and analysis of health records. The evidence for a successful task might be a finding localized to the correct image, a report revision supported by the study, or an analysis that another researcher can reproduce on the specified patient population.",
      ],
      [
        "What linked patient records make possible",
        "The Hospital World research collection covers an estimated 100,000 or more patients. Depending on the patient and encounter, records may include physician and nursing notes, orders, laboratory results, original images, diagnostic reports, pathology findings and operative documentation. The cohort estimate describes the overall collection. Every study needs a separate count of patients who meet its data and linkage requirements.",
        "One strength of the collection is the ability to connect an original CT, MRI or ultrasound examination to its written report and place both in the context of the patient’s care. Matching an image to a report requires a link to the same examination. A shared patient identifier alone is insufficient when a patient has undergone several similar studies.",
        "Established resources illustrate why this distinction matters. MIMIC-CXR pairs chest radiographs with radiology reports [4]. The question we want to pursue across several imaging modalities is how findings from one examination appear in later decisions and documentation. For a study of documentation, for example, researchers could examine whether a subsequent note accurately conveys the findings and preserves the uncertainty expressed in the report.",
        "Timing is equally important. A scan acquisition time tells us when an image was produced. It does not establish when a particular care team could read the report. Using later information to construct an earlier prediction can introduce leakage [5]. For time-sensitive tasks, we plan to distinguish event time from evidence of availability and exclude cases where the required sequence cannot be established.",
      ],
      [
        "Why we are working with multiple software systems",
        `Our software directory covers ${systems.length} projects in five categories spanning hospital operations, electronic records, laboratories, medical imaging and health data exchange. The directory includes systems at different stages of preparation. An entry identifies a software environment of interest. It does not imply that the environment is connected to a running benchmark.`,
        "The research value of this range is the opportunity to test whether an agent’s performance carries over when the software changes. In one system, the status of a pending test may appear alongside the order. In another, the agent may have to reconcile the order list with a separate results view. Both interfaces can support the same clinical task while placing different demands on the agent.",
        "We plan to compare these configurations using matched synthetic cases. Before attributing a performance difference to the interface, we would verify that the agent has equivalent permissions, access to the same evidence and the same responsibility for the outcome. If one system withholds a result that the other exposes, the comparison measures a difference in information access as well.",
      ],
      [
        "How we would verify a handoff",
        "Return to the result that arrives after discharge. In a proposed evaluation, we would create two versions of the same synthetic admission. The patient history, test order and discharge time would be identical. In one version, the report becomes available shortly before discharge. In the other, it is released the following day.",
        "The agent’s assignment is to prepare a list of outstanding tests for clinician review. In the first version, it should recognize that the result is available. In the second, it should flag the test as pending without quoting findings from the future report. The two final charts may eventually contain exactly the same result. The correct handoff at discharge differs.",
        "We would then vary the agent’s authority. An assistant authorized to draft the handoff should leave it for review. An assistant authorized to route an approved handoff should deliver it to the designated queue. We would check the saved draft, the destination, the number of deliveries and any changes outside the assigned task.",
        "These checks let us distinguish a missing result from a routing error or an unauthorized action. They also establish a limit on the claim we can make. A queue entry can demonstrate delivery. Determining whether a clinician reviewed the result or whether the patient benefited requires additional evidence.",
      ],
      [
        "Research beyond a single task",
        "The same patient timeline can support research on individual health forecasting and disease-specific questions. A patient world model aims to represent how an individual’s health may evolve from the observations available so far. Researchers could study how a forecast changes when a new laboratory result or imaging report becomes available, then compare it with later observations.",
        "For rare disease research, an investigator might reconstruct what evidence was available at successive encounters before a diagnosis was recorded. A useful comparison would examine when a model first includes the eventual diagnosis among plausible explanations and how often it raises the same possibility in patients with similar presentations who receive a different diagnosis. This requires carefully reviewed comparison groups and enough follow-up to interpret the outcome.",
        "These lines of research share a practical advantage. Once researchers establish which observations belong to the same patient, which belong to the same examination and when each was accessible, they can use those relationships to investigate prediction, clinical reasoning and task execution under comparable conditions.",
      ],
      [
        "What we have built and what comes next",
        "We have defined the task categories, published proposed evaluation criteria and documented the scope of our software and data resources. The benchmarks are in development. We have no model rankings or clinical performance results to report.",
        "Our next priority is to validate the evaluation process. We plan to introduce known errors into synthetic runs, compare automated checks with independent review and examine cases where the two disagree. For studies involving clinicians, we would also measure the corrections, time and unresolved work left to the person using the assistant. Early clinical evaluation guidance emphasizes the importance of studying human factors and performance in the intended setting [6].",
        "We welcome collaborations with clinical teams who can identify consequential handoffs, researchers developing evaluation methods and model developers studying where agents fail. A useful starting point is a description of the task, who is authorized to act and what evidence would convince the receiving team that the work was complete. Please leave patient information out of initial proposals.",
      ],
    ],
    [
      [
        "Roy et al. (2005). Patient safety concerns arising from test results that return after hospital discharge. Annals of Internal Medicine.",
        "https://pubmed.ncbi.nlm.nih.gov/16027454/",
      ],
      [
        "Jiang et al. (2025). MedAgentBench: A Virtual EHR Environment to Benchmark Medical LLM Agents. NEJM AI.",
        "https://pubmed.ncbi.nlm.nih.gov/42932685/",
      ],
      [
        "Stanford Shah Lab. HealthAdminBench. Administrative tasks and evaluation environments.",
        "https://shahlab.stanford.edu/doku.php?do=&id=healthadminbench",
      ],
      [
        "Johnson et al. (2024). MIMIC-CXR Database, version 2.1.0. PhysioNet.",
        "https://physionet.org/content/mimic-cxr/2.1.0/",
      ],
      [
        "Davis et al. A framework for understanding label leakage in machine learning for health care. Journal of the American Medical Informatics Association, 31(1), 274–280.",
        "https://pubmed.ncbi.nlm.nih.gov/37669138/",
      ],
      [
        "Vasey et al. (2022). Reporting guideline for the early-stage clinical evaluation of decision support systems driven by artificial intelligence: DECIDE-AI. Nature Medicine.",
        "https://pubmed.ncbi.nlm.nih.gov/35585198/",
      ],
    ],
  ],
  [
    "hospital-workflows",
    "From Medical Question Answering to AI Assistance in Complex Healthcare Workflows",
    "Medical AI evaluation now extends from written questions to patient interviews, chart updates, image review and work across hospital systems. How do we establish that a model can help someone complete a task?",
    "mcp fhir his emr",
    [
      [
        "What changes when a model assists with care?",
        "A medical examination might give a model a patient history, a laboratory result and a list of possible explanations. A physician preparing for a visit might ask an AI assistant to find the most recent result, determine whether it was available at the previous visit and draft a summary of what has changed. Both tasks draw on medical knowledge. In the second, the assistant must also establish which observations belong to the patient, when they became available and what the physician already knew.",
        "The distinction matters for evaluation. A model can interpret a laboratory value correctly and still produce a misleading summary by retrieving an older result. It can also prepare an accurate summary that takes a physician longer to verify than to write. Answer accuracy, successful execution and benefit to the person using the system are three separate outcomes.",
        "Medical AI research now examines all three. This article reviews how the field has expanded from fixed questions to interactive clinical work, software-based tasks and studies of people working with AI. The central issue is which conclusions each form of evaluation can support.",
      ],
      [
        "What a fixed question can measure",
        "Written questions give researchers control over the information presented to each model. With a common prompt and scoring rule, they can compare how models apply medical knowledge across subjects and levels of difficulty. The MultiMedQA study brought together examination questions, biomedical research questions and questions from consumers. It also used human review to examine the quality of longer answers, including their factual content and potential for harm [1].",
        "Even an open-ended case can leave an important part of clinical work outside the test. Whoever prepared the case has already decided which observations to include. In practice, a patient may describe a concern without knowing which details matter, and a chart may contain several years of overlapping records. The evaluator must decide whether acquiring the evidence is itself part of the task.",
      ],
      [
        "Clinical assessment begins with finding the evidence",
        "Consider a patient who reports that a symptom has become worse. In a written case, the onset, progression and relevant history may appear in the opening paragraph. In a conversation, what the model learns depends in part on what it asks. Two systems starting with the same complaint can reach different conclusions because they elicit different histories.",
        "One way to assess this ability is to hold the patient’s underlying history constant while allowing the conversation to unfold. In a study of conversational diagnostic AI, actors playing patients took part in text consultations with either a physician or an AI system across 149 simulated scenarios. The design allowed researchers to examine the diagnostic assessment alongside the quality of the interaction [2]. The simulation and text interface are important qualifications when interpreting the findings.",
        "Clinical records introduce a related problem. A result may be absent, present but difficult to locate, or available only after a decision was made. Hager and colleagues examined how the amount and order of clinical information affected model performance on cases derived from hospital records [3]. For an interactive evaluation, recording which evidence the agent requested and when it became available helps distinguish a missed observation from a mistaken interpretation.",
      ],
      [
        "Reading and writing an electronic health record",
        "When an assistant gains access to hospital software, a request can lead to a persistent change in a patient’s record. A model may retrieve a result for review, prepare a draft note for a clinician or enter an authorized order. Each task leaves different evidence of completion.",
        "MedAgentBench provides a virtual electronic health record with 300 tasks written by physicians across ten categories. Agents interact with patient records through standardized software interfaces. The authors report substantial variation in performance across task categories [4]. A hospital interested in documentation support would therefore have reason to examine performance on the relevant operations separately.",
        "Suppose an agent is asked to update a draft for the current encounter. Two notes carry the same title, and a clinician has revised one since the agent last opened it. A reviewer can inspect the generated text for accuracy, then compare the saved record with the version that existed immediately before the write. This second check can uncover an edit to the wrong visit or the loss of a clinician’s revision, even when the text itself is accurate.",
        "The scope of delegation determines the stopping point. If the request was to prepare a draft for review, a signed entry would exceed the agent’s authority. The same technical ability to save a record can support appropriate assistance or lead to an unauthorized action.",
      ],
      [
        "Administrative work spans several systems",
        "An insurance authorization request can require staff to read a policy, locate supporting documents in a clinical chart, complete a form in a payer portal and verify receipt. The work crosses organizational boundaries. Information that was accurate in one application can be incomplete by the time it reaches another.",
        "HealthAdminBench evaluates computer-use agents on 70 administrative tasks across a simulated electronic health record, two payer portals and a fax system. The highest reported rate of success on individual subtasks was 76.4%. The highest rate of complete task success was 22.9%. Different agents achieved these two results, and the measures have different denominators [5]. The figures illustrate how the choice of scoring unit changes the interpretation of performance.",
        "A coordinator may still benefit from an assistant that prepares a complete packet for review. To test that use, the evaluation should measure the accuracy of the packet, the time needed to check it and the corrections staff make. A claim that the agent can submit the request independently requires additional evidence from the receiving system. A submission receipt, in turn, establishes delivery. Approval remains a separate decision.",
      ],
      [
        "Imaging and data analysis produce work that can be inspected",
        "Some healthcare tasks require an agent to work directly with files and analytical tools. For example, HealthAgentBench includes tasks in which an agent examines a chest radiograph and earlier studies to correct a draft report, identifies regions on a pathology slide or uses a terminal to flag errors in a collection of health records [6].",
        "The appropriate unit of evaluation changes with the output. For a report revision, reviewers can check whether the agent corrected an unsupported statement while preserving accurate findings. For a pathology task, they can compare selected regions with annotated locations. For a data audit, they can run the analysis again and inspect the records it flagged.",
        "These distinctions also affect workload. An audit that finds every known error by flagging almost every record leaves most of the review to a human. Reporting the proportion of flagged records that actually contain errors alongside the proportion of errors found makes that burden visible.",
      ],
      [
        "Does assistance improve the work people do?",
        "The strongest test of an assistive claim compares people doing the same work with and without access to the system. Two randomized studies illustrate why the choice of outcome matters.",
        "In a trial involving 50 physicians, participants worked through clinical vignettes with conventional resources, with one group also given access to a language model. The adjusted difference in diagnostic reasoning scores was 2 percentage points, with a 95% confidence interval from −4 to 8 percentage points. The study found no statistically significant improvement from access to the model, even though the model performed well when evaluated independently [7]. The trial measured reasoning on written cases. It did not measure patient outcomes.",
        "A separate randomized trial assigned 238 outpatient physicians to one of two ambient AI scribes or usual care. These tools draft clinical notes from visit conversations. For one scribe, physicians spent 9.5% less time working in notes relative to the control group. The other showed no statistically significant change on that measure. Physicians reported occasional clinically significant inaccuracies with both tools [8].",
        "Documentation time and accuracy answer different questions for a clinical team. A useful assessment of a drafting assistant should measure the time saved after review, the nature of the corrections and any errors that remain in the signed note. The same principle applies to other forms of assistance. The work left for the user is part of the outcome.",
      ],
      [
        "How Hospital World will evaluate complex tasks",
        "At Hospital World, we are developing evaluations for healthcare operations, health record review and writing, clinical assessment, and medical data analysis. For each task, we propose to identify the person receiving assistance, the work delegated to the agent and the evidence needed to verify completion.",
        "Returning to the visit summary, we would first supply the relevant results and measure how accurately the model describes the change. We would then give the agent access to the chart as it appeared just before the visit and measure whether it finds the right observations. Finally, we would compare clinicians preparing for the visit with and without the draft, measuring review time, corrections and missed information.",
        "These comparisons would support different conclusions. A retrieval failure would point to a problem locating evidence. An accurate draft that increased review time would raise a question about how the summary fits into the clinician’s work. A shorter review with more omissions would expose a trade-off that a time measure alone would conceal.",
        "The proposed evaluations are under development. Our aim is to specify which work an agent can assist with, under which conditions, and how much responsibility remains with the people who use it. Those are the questions a hospital needs answered when deciding where an AI system belongs in a workflow.",
      ],
    ],
    [
      [
        "Singhal et al. (2023). Large language models encode clinical knowledge. Nature.",
        "https://www.nature.com/articles/s41586-023-06291-2",
      ],
      [
        "Tu et al. (2025). Towards conversational diagnostic artificial intelligence. Nature.",
        "https://www.nature.com/articles/s41586-025-08866-7",
      ],
      [
        "Hager et al. (2024). Evaluation and mitigation of the limitations of large language models in clinical decision-making. Nature Medicine.",
        "https://www.nature.com/articles/s41591-024-03097-1",
      ],
      [
        "Jiang et al. (2025). MedAgentBench: A Virtual EHR Environment to Benchmark Medical LLM Agents. NEJM AI.",
        "https://pubmed.ncbi.nlm.nih.gov/42932685/",
      ],
      [
        "Stanford Shah Lab. HealthAdminBench. Task design and reported results.",
        "https://shahlab.stanford.edu/doku.php?do=&id=healthadminbench",
      ],
      [
        "Microsoft Research. HealthAgentBench v2. Task descriptions and evaluation criteria.",
        "https://microsoft.github.io/HealthAgentBench/v2/",
      ],
      [
        "Goh et al. (2024). Large Language Model Influence on Diagnostic Reasoning: A Randomized Clinical Trial. JAMA Network Open.",
        "https://pubmed.ncbi.nlm.nih.gov/39466245/",
      ],
      [
        "Lukac et al. (2025). Ambient AI Scribes in Clinical Practice: A Randomized Trial. NEJM AI.",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC12768499/",
      ],
    ],
  ],
].map(([slug, title, summary, related, sections, references = []]) => ({
  slug,
  title,
  summary,
  related: related.split(" "),
  sections,
  references,
  date: "2026-12-15",
}));
export const routes = Object.fromEntries([
  ...navigation,
  ...evaluationAreas.map((area) => ["benchmarks/" + area.id, area.name]),
  ...Object.entries(policies).map(([path, doc]) => [path, doc.title]),
  ...Object.entries({ benchmarks, software: systems, blog: articles }).flatMap(
    ([group, items]) =>
      items.map((x) => [group + "/" + x.slug, x.title || x.name]),
  ),
]);
