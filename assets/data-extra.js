/* Extra content: new-officer learning, senior-officer management templates, multilingual cards.
   Field-aid content only. Confirm against your project HSE plan, company procedures and current authority documents.
   Arabic, Hindi and Urdu cards are plain-language safety messages: have a native speaker review them before first use. */
window.HSE_X = (function () {
  "use strict";

  /* ---------- Extra checklists (audit & review) merged into the main list ---------- */
  var extraChecklists = [
    {
      id: "cl-audit-prep", title: "Audit & Inspection Readiness", freq: "Audit",
      items: [
        "HSE plan approved, current and available on site",
        "Risk assessments and method statements exist for every active high-risk task",
        "Permit-to-work register complete; closed permits filed",
        "Induction records available for every person on site",
        "Training and competency records (riggers, operators, scaffolders, first aiders) current",
        "Third-party certificates valid for cranes, lifting gear, pressure equipment and vehicles",
        "Incident and near-miss register up to date with investigations attached",
        "Corrective-action register current; no unexplained overdue items",
        "Toolbox talk and inspection records for the last 3 months available",
        "Emergency plan displayed; drill records and assembly point confirmed",
        "Subcontractor HSE documents and insurance on file",
        "Medical fitness records available where required",
        "Housekeeping, walkways and storage tidy and safe",
        "Edge protection, openings, barricades and signage in place",
        "Fire extinguishers tagged, in date and accessible",
        "First-aid room/kits stocked and first aiders identified",
        "Temporary electrics tagged, RCD protected and boards locked",
        "Scaffolds tagged with current inspection",
        "Chemicals stored correctly with safety data sheets available",
        "Welfare, drinking water and shaded rest areas in place (heat controls in season)",
        "Ask three workers: do they know the emergency plan, assembly point and who to report to?",
        "Ask two supervisors: do they know the limits of their permits and the stop-work process?"
      ]
    },
    {
      id: "cl-ms-review", title: "Method Statement Review", freq: "Review",
      items: [
        "Scope, location and duration clearly described",
        "Hazards identified for each step, linked to a risk assessment",
        "Control hierarchy applied (eliminate, substitute, engineer, administer, PPE)",
        "Work sequence is logical and safe; interfaces with other trades covered",
        "Competent persons and supervisors named",
        "Plant, equipment and certificates listed and valid",
        "Required permits identified (hot work, height, confined space, excavation, lifting, isolation)",
        "Emergency and rescue arrangements suit the task (including rescue from height or confined space)",
        "Environmental limits stated (heat, wind, rain, lighting)",
        "Communication method defined (signals, radios, exclusion zones)",
        "Workforce briefed and briefing signed",
        "Approval signatures complete and review triggers stated"
      ]
    },
    {
      id: "cl-lift-review", title: "Lift Plan Review", freq: "Review",
      items: [
        "Lift classified (routine or critical) and approved at the right level",
        "Load weight and centre of gravity verified, including rigging and hook block",
        "Crane capacity checked against the load chart at the working radius",
        "Ground bearing and outrigger mats assessed; setup location confirmed",
        "Crane and lifting accessories have valid third-party certificates",
        "Operator, rigger and signaller competent and authorised",
        "Wind limit and weather criteria stated; person responsible for monitoring named",
        "Exclusion zone and barriers planned; pedestrians and traffic controlled",
        "Overhead lines, structures and obstructions checked",
        "Signals and communication agreed",
        "Contingency planned (load stuck, crane fault, weather change)",
        "Pre-lift briefing recorded and signed"
      ]
    }
  ];
  if (window.HSE_DATA && window.HSE_DATA.checklists) {
    extraChecklists.forEach(function (c) { window.HSE_DATA.checklists.push(c); });
  }

  /* ---------- How-to-inspect guides per checklist ---------- */
  var guides = {
    "cl-site-daily": {
      good: ["Walkways are clear, dry and well lit", "Edges and openings are guarded or covered and signed", "Permits displayed match the work you actually see", "Workers wear the right PPE and can explain the plan for the task"],
      fail: ["Stop the hazard or barricade it straight away", "Tell the supervisor and record the defect with a due date", "Re-inspect before work resumes"],
      evidence: "Photo showing the location, the date and time, and note who you told."
    },
    "cl-scaffold-weekly": {
      good: ["Tag is current and legible", "Base plates sit on firm sole boards", "Platforms are fully boarded with no gaps", "Ties and bracing are complete"],
      fail: ["Close access and fit a red or do-not-use tag", "Only competent scaffolders may repair or alter it", "Re-inspect and re-tag before use"],
      evidence: "Photo of the tag, base, ties and platform; note the scaffold ID."
    },
    "cl-excavation-daily": {
      good: ["Sides are sloped, benched or shored as planned", "Spoil and plant are held back from the edge", "Access ladders are within easy reach", "Services are located and marked"],
      fail: ["Stop entry and evacuate the excavation", "Add support or slope the sides", "A competent person re-inspects before anyone re-enters"],
      evidence: "Photos of the edge, shoring, access and service markings."
    },
    "cl-lifting-daily": {
      good: ["Lift plan matches the lift being done", "Certificates and tags are valid", "Outriggers are fully extended on mats", "Exclusion zone is clear and enforced"],
      fail: ["Stop the lift and lower the load safely", "Do not restart until the appointed person confirms", "Record the cause and the fix"],
      evidence: "Photos of certificates, tags, setup and the exclusion zone."
    },
    "cl-loto-weekly": {
      good: ["Each worker holds their own lock on the isolation point", "Test-dead result is recorded", "Boards are locked and RCDs trip when tested", "Cables are protected and elevated"],
      fail: ["Stop work and do not re-energise", "Find the permit holder and the isolating person", "Fix and re-verify before work continues"],
      evidence: "Photo of lock and tag at the isolation point; note permit number."
    },
    "cl-fire-weekly": {
      good: ["Extinguishers are sealed, in date and visible", "Hot work areas are clear of combustibles", "Escape routes are open and signed", "Flammable stores are ventilated and signed"],
      fail: ["Replace or recharge extinguishers", "Remove combustibles or stop hot work", "Unblock routes immediately"],
      evidence: "Photo of the extinguisher tag, store, or blocked route."
    },
    "cl-welfare-heat": {
      good: ["Cool drinking water is close to every work area", "Shaded or cooled rest areas are available and used", "Midday schedule is posted in season", "Supervisors can recognise heat illness"],
      fail: ["Provide water and shade now", "Adjust the work-rest pattern", "Escalate to the site manager if anyone is unwell"],
      evidence: "Photos of water points, rest areas and the posted schedule."
    },
    "cl-ppe-daily": {
      good: ["Correct PPE for the task, in good condition and worn properly", "Harnesses are inspected and tagged", "Eye, hearing and respiratory protection used where signed"],
      fail: ["Stop the person until compliant", "Issue replacement PPE", "Record repeat issues and raise with the supervisor"],
      evidence: "Photo avoiding faces where possible; note date, area and trade."
    },
    "cl-monthly-mgmt": {
      good: ["Actions are closed on time", "Certificates are current", "Trends are reviewed and shared", "Drills and tests are done"],
      fail: ["Give every gap an owner and due date", "Escalate overdue items", "Record agreed actions in the register"],
      evidence: "Registers, reports and meeting notes."
    },
    "cl-audit-prep": {
      good: ["Documents can be found in minutes", "Site matches what the paperwork says", "Workers can explain emergency and reporting arrangements"],
      fail: ["Log each gap as an action with an owner and date", "Fix quick items on the day", "Brief the site manager on the larger gaps"],
      evidence: "Photos and scans of key records; list of agreed actions."
    },
    "cl-ms-review": {
      good: ["Every step has hazards and controls", "Rescue and emergency arrangements are realistic", "Permit needs are identified"],
      fail: ["Return the method statement with specific comments", "Do not allow the task to start until resolved"],
      evidence: "Signed review sheet or comments log."
    },
    "cl-lift-review": {
      good: ["Capacity has a clear margin at the working radius", "Ground and mats are assessed", "Exclusion zone and contingency are defined"],
      fail: ["Reject the plan and state what is missing", "Re-review after changes before the lift date"],
      evidence: "Signed lift plan and load chart extract."
    }
  };

  /* ---------- First 90 days ---------- */
  var first90 = [
    {
      id: "w1", title: "Week 1: Orient",
      tasks: [
        "Get the HSE plan, organisation chart and site emergency plan",
        "Walk the site with a supervisor and mark hazards you notice",
        "Locate assembly points, first-aid points, fire equipment and exits",
        "Meet the site manager, supervisors, subcontractor representatives and first aiders",
        "Learn the permit-to-work system and where the permit register is kept",
        "List the high-risk activities planned this month",
        "Confirm your own authority, registration and reporting line with your employer",
        "Save the emergency numbers and authority contacts on your phone"
      ]
    },
    {
      id: "w24", title: "Weeks 2 to 4: Build routine",
      tasks: [
        "Start a daily inspection routine and keep the records",
        "Deliver your first toolbox talk",
        "Review the risk assessments and method statements for upcoming work",
        "Check certificates for cranes and lifting gear",
        "Read the incident and near-miss history for the site",
        "Set up the document and expiry tracker",
        "List all subcontractors and their supervisors",
        "Practise writing a clear safety observation"
      ]
    },
    {
      id: "m2", title: "Month 2: Take ownership",
      tasks: [
        "Lead a site induction session",
        "Audit a sample of permits against the actual work",
        "Track corrective actions to closure with owners and dates",
        "Walk the site weekly with each major subcontractor",
        "Take part in or run an emergency drill",
        "Prepare your first monthly HSE report"
      ]
    },
    {
      id: "m3", title: "Month 3: Improve",
      tasks: [
        "Review your KPIs and what is driving them",
        "Identify training gaps and plan toolbox talks to match",
        "Run a mock audit with the readiness checklist",
        "Share lessons learned with supervisors",
        "Agree next quarter's HSE priorities with the site manager"
      ]
    }
  ];

  /* ---------- Glossary ---------- */
  var glossary = [
    ["ALARP", "As Low As Reasonably Practicable. Reduce risk until further reduction would cost grossly more than the benefit."],
    ["Appointed person", "Person with overall responsibility for planning and supervising a lifting operation."],
    ["Banksman / signaller", "Trained person who guides a vehicle, plant or crane load using agreed signals."],
    ["Competent person", "Someone with the training, knowledge and experience to do a task or inspection safely."],
    ["Confined space", "A space not designed for continuous occupation, with limited entry and exit and a risk of harmful atmosphere or entrapment."],
    ["Corrective action", "Action taken to fix a problem that has already been found."],
    ["DCD", "Dubai Civil Defense. Fire, rescue and life safety authority."],
    ["DEWA", "Dubai Electricity and Water Authority."],
    ["Dangerous occurrence", "An event with potential for serious harm even if nobody was hurt, such as a structural collapse or crane overturn."],
    ["DM", "Dubai Municipality."],
    ["EHS", "Environment, Health and Safety."],
    ["ERP", "Emergency Response Plan."],
    ["First aid case (FAC)", "Minor injury treated on site that does not meet the recordable definition."],
    ["Heat index", "A combined measure of air temperature and humidity that shows how hot it feels."],
    ["HIRA", "Hazard Identification and Risk Assessment."],
    ["Hot work", "Welding, cutting, grinding or any work producing sparks, flame or heat that could ignite materials."],
    ["HSE", "Health, Safety and Environment."],
    ["Induction", "Briefing given to everyone before they start work on a site."],
    ["Isolation", "Disconnecting and securing energy sources or services so equipment cannot be started."],
    ["JSA / JHA", "Job Safety Analysis or Job Hazard Analysis. Step-by-step breakdown of a task with hazards and controls."],
    ["Lagging indicator", "A measure of past outcomes, such as injury rates."],
    ["Leading indicator", "A measure of preventive activity, such as inspections done or actions closed on time."],
    ["LOTO", "Lock-Out Tag-Out. Applying personal locks and tags to isolation points."],
    ["LTI", "Lost Time Injury. An injury that causes the person to miss work after the day of the incident."],
    ["LTIFR", "Lost Time Injury Frequency Rate, usually per 1,000,000 hours worked."],
    ["MEWP", "Mobile Elevating Work Platform, such as a scissor lift or boom lift."],
    ["MOHRE", "UAE Ministry of Human Resources and Emiratisation."],
    ["Near miss", "An event that could have caused harm but did not."],
    ["NCR", "Non-Conformance Report. Records a failure to meet a requirement."],
    ["NOC", "No Objection Certificate issued by an authority or utility."],
    ["PCFC / Trakhees", "Ports, Customs and Free Zone Corporation. Trakhees is its regulatory arm for several Dubai zones."],
    ["PPE", "Personal Protective Equipment."],
    ["Preventive action", "Action taken to stop a problem happening in future."],
    ["PTW", "Permit-to-Work. A formal authorisation for high-risk work."],
    ["RCD", "Residual Current Device. Cuts the supply quickly if current leaks to earth."],
    ["Recordable injury (TRI)", "Injury that meets the recording definition used by your company or client; commonly includes lost time, restricted work and medical treatment cases."],
    ["Residual risk", "Risk remaining after controls are applied."],
    ["Risk matrix", "Grid that combines likelihood and severity into a risk rating."],
    ["Root cause", "The underlying reason an event happened, usually in systems or management arrangements."],
    ["RTA", "Roads and Transport Authority."],
    ["SDS", "Safety Data Sheet for a chemical."],
    ["Severity rate", "Lost days per unit of hours worked, to show how serious injuries are."],
    ["Stop-work authority", "The right and duty of anyone on site to stop work they believe is unsafe."],
    ["SWL / WLL", "Safe Working Load / Working Load Limit of lifting equipment."],
    ["TBT", "Toolbox Talk. A short safety talk given to a work crew."],
    ["TRIR", "Total Recordable Injury Rate. Often per 200,000 or 1,000,000 hours."],
    ["WBGT", "Wet Bulb Globe Temperature. Measures heat stress using temperature, humidity, radiant heat and air movement."]
  ].map(function (x) { return { t: x[0], d: x[1] }; });

  /* ---------- Authority, escalation and observation writing ---------- */
  var authority = [
    {
      title: "Stop-work authority",
      points: [
        "Anyone who sees an imminent danger can and should stop the work. Confirm how your company defines this in its HSE plan.",
        "Stop the task, make the area safe, then explain calmly why.",
        "Do not restart until the hazard is controlled and the supervisor and the person who stopped the work agree.",
        "Record every stop-work and thank the people who raise concerns."
      ]
    },
    {
      title: "Escalation ladder",
      points: [
        "Worker or crew: ask them to fix it now where it is safe to do so.",
        "Supervisor or foreman: agree the fix and a time limit.",
        "Site manager: for repeated or serious items, or when time limits are missed.",
        "Company HSE manager and project director: for high-risk items or a stop-work decision that is challenged.",
        "Authorities: follow the legal and contractual reporting duties for incidents."
      ]
    },
    {
      title: "How to write a useful observation",
      points: [
        "Where: exact location, level, grid line or area.",
        "What: facts you saw, not opinions.",
        "Why it matters: what could realistically happen.",
        "What you did: immediate action and who you told.",
        "What is needed: the fix, owner and due date.",
        "Photograph the issue and the location, avoiding faces where possible."
      ]
    },
    {
      title: "When people push back",
      points: [
        "Stay calm and focus on the task and the hazard, not the person.",
        "Ask questions: what is the plan, and how will you stop the fall, fire or collapse?",
        "Offer a practical safer option and the help to get it.",
        "If the risk is serious and the work continues, stop it and escalate.",
        "Follow up later to recognise good practice as well as defects."
      ]
    },
    {
      title: "Your limits",
      points: [
        "Do not approve or direct work outside your competence; involve a competent person.",
        "Do not sign off permits, lifts or inspections you have not verified.",
        "Do not hide, delay or soften incident information.",
        "Ask for help early. Senior colleagues expect it."
      ]
    }
  ];

  /* ---------- Quizzes ---------- */
  var quizzes = [
    {
      id: "dubai", title: "Dubai basics", intro: "Emergency numbers, midday break and reporting.",
      qs: [
        { q: "Which number calls an ambulance in the UAE?", o: ["999", "998", "997", "991"], a: 1, e: "998 is the ambulance number. 999 is police and 997 is Civil Defense (fire)." },
        { q: "What are the annual Midday Break dates?", o: ["1 May to 31 July", "15 June to 15 September", "1 July to 30 September", "15 May to 15 August"], a: 1, e: "The ban runs from 15 June to 15 September each year." },
        { q: "During the Midday Break, work in direct sun or open areas is banned between:", o: ["11:00 AM and 1:00 PM", "12:00 PM and 2:00 PM", "12:30 PM and 3:00 PM", "1:00 PM and 4:00 PM"], a: 2, e: "The banned period is 12:30 PM to 3:00 PM." },
        { q: "Where can Midday Break violations be reported?", o: ["MOHRE 600590000", "DEWA 991", "Civil Defense 997", "Dubai Police 901 only"], a: 0, e: "MOHRE takes reports on 600590000, through its website or its app." },
        { q: "Which number do you call for a fire?", o: ["998", "992", "997", "800900"], a: 2, e: "997 reaches Civil Defense for fire and rescue." },
        { q: "Official pages quote 24 or 48 hours for notifying MOHRE of a workplace injury. What is a sensible approach?", o: ["Wait until the report is finished", "Use the shortest period as your target and confirm the current rule", "Only report if someone is hospitalised", "Report after the authority inspects"], a: 1, e: "Use the shortest period as your internal target and confirm the current requirement with MOHRE." }
      ]
    },
    {
      id: "ptw", title: "Permit-to-work", intro: "Hot work, confined space and isolation.",
      qs: [
        { q: "Where must the attendant stay during a confined space entry?", o: ["Inside with the entrant", "Outside at all times", "At the permit office", "Wherever is convenient"], a: 1, e: "The attendant stays outside, keeps the entry log and raises the alarm." },
        { q: "Commonly, how long should a fire watch continue after hot work ends?", o: ["No time", "5 minutes", "At least 30 minutes", "Until the end of the week"], a: 2, e: "Good practice is a fire watch for at least 30 minutes after work, or longer if your procedure says so." },
        { q: "After locking out an isolation point, what comes next before touching equipment?", o: ["Start work", "Test and prove it is dead", "Remove the lock", "Sign the permit later"], a: 1, e: "Test-prove-test to confirm zero energy before work." },
        { q: "An entrant in a confined space collapses. What is the right first response?", o: ["Enter immediately to pull them out", "Raise the alarm and call the trained rescue team", "Wait and see", "Remove the gas monitor"], a: 1, e: "Many deaths occur when would-be rescuers enter. Raise the alarm and use the trained rescue team." },
        { q: "What must gas cylinders for hot work have fitted?", o: ["Flashback arrestors", "Paint markings only", "Locks", "A siren"], a: 0, e: "Flashback arrestors on torches and regulators help stop flame travelling back." },
        { q: "Conditions change in the middle of a permitted task. What do you do?", o: ["Carry on", "Stop, reassess and revalidate the permit", "Finish quickly", "Ask the crew to decide"], a: 1, e: "A permit covers the assessed conditions. When they change, stop and reassess." }
      ]
    },
    {
      id: "heat", title: "Heat stress", intro: "Prevent, recognise and act.",
      qs: [
        { q: "Confusion, collapse and hot dry skin are signs of:", o: ["Heat cramps", "Heat exhaustion", "Heat stroke", "Dehydration only"], a: 2, e: "Heat stroke is a medical emergency: call 998 and cool the person fast." },
        { q: "How often should workers drink in hot conditions?", o: ["Once per shift", "Every 20 to 30 minutes", "Only when thirsty", "Only at lunch"], a: 1, e: "Drink regularly before thirst appears." },
        { q: "First aid for suspected heat stroke:", o: ["Give hot tea", "Wait in the sun", "Call 998 and cool aggressively", "Give salt tablets"], a: 2, e: "Call 998 and cool with cold water or ice packs at neck, armpits and groin." },
        { q: "Who is at highest risk early in the summer?", o: ["Supervisors", "New or unacclimatised workers", "Office staff", "Drivers only"], a: 1, e: "Acclimatisation takes days; new workers need extra care." },
        { q: "The advisory tool in this app is:", o: ["A measured WBGT", "An estimate from temperature and humidity", "A legal limit", "A weather forecast"], a: 1, e: "It estimates the heat index. Use measured WBGT where available." },
        { q: "The Midday Break rule bans:", o: ["All work", "Work in direct sun or open areas at the stated hours", "Indoor work", "Night work"], a: 1, e: "It applies to outdoor work in direct sun or open areas, with limited exemptions." }
      ]
    },
    {
      id: "height", title: "Height & scaffolds", intro: "Falls are a leading cause of serious injury.",
      qs: [
        { q: "Which protection comes first?", o: ["Harness", "Guardrails and covers", "Warning tape", "Training only"], a: 1, e: "Collective protection first; harness is the last line." },
        { q: "What is the ladder angle rule?", o: ["1:2", "2:1", "4:1", "1:1"], a: 2, e: "1 unit out for every 4 up." },
        { q: "How far should a ladder extend above the landing?", o: ["0.1 m", "At least 1 m", "0.5 m", "No need"], a: 1, e: "At least 1 m gives a handhold when stepping off." },
        { q: "In common tag systems a red scaffold tag means:", o: ["Safe to use", "Do not use", "Inspect next month", "Only for painters"], a: 1, e: "Red means do not use until inspected and corrected." },
        { q: "When should a harness be inspected?", o: ["Yearly", "Before every use", "Never", "Only after a fall"], a: 1, e: "Check it before every use and remove it from service if damaged." },
        { q: "Which control helps prevent falling objects?", o: ["Toe boards, exclusion zones and tool lanyards", "Opening the area", "Working faster", "Thicker gloves"], a: 0, e: "Stop items leaving the platform and keep people out of the drop zone." }
      ]
    },
    {
      id: "lift", title: "Lifting, excavation & electrical", intro: "Common high-risk site activities.",
      qs: [
        { q: "Who may stand under a suspended load?", o: ["The rigger", "The signaller", "Nobody", "The supervisor"], a: 2, e: "Nobody stands under a suspended load." },
        { q: "Lifting accessories must have:", o: ["Valid third-party certification", "A shiny finish", "Any colour tag", "Only a purchase receipt"], a: 0, e: "Certification and inspection records show the gear is fit." },
        { q: "Before entering a trench:", o: ["Go in quickly", "Competent person inspection and shoring or sloping in place", "Wear a bright vest", "Ask the crane operator"], a: 1, e: "Support the sides and inspect before entry." },
        { q: "Near underground services you should:", o: ["Use a breaker", "Locate, mark and hand dig", "Dig faster", "Ignore drawings"], a: 1, e: "Use drawings, scanning and hand digging to avoid strikes." },
        { q: "An RCD protects against:", o: ["Water shortage", "Earth leakage shock", "Heat only", "Noise"], a: 1, e: "It trips quickly when current leaks to earth." },
        { q: "Wind reaches the crane load chart limit. You:", o: ["Continue carefully", "Stop lifting as the chart and appointed person require", "Add weight", "Remove the exclusion zone"], a: 1, e: "Follow the manufacturer's limits and stop when exceeded." }
      ]
    },
    {
      id: "risk", title: "Risk & incidents", intro: "Scoring, response and learning.",
      qs: [
        { q: "Likelihood 4 times severity 5 equals:", o: ["9", "16", "20", "25"], a: 2, e: "4 x 5 = 20, which falls in the Extreme band (17 to 25)." },
        { q: "Likelihood 3 times severity 3 equals 9. This band is:", o: ["Low", "Medium", "High", "Extreme"], a: 1, e: "5 to 9 is Medium in the matrix used here." },
        { q: "What is the first action at an incident?", o: ["Write the report", "Make the area safe and call emergency services if needed", "Move all equipment", "Wait for the manager"], a: 1, e: "Protect people first, then preserve the scene." },
        { q: "Why preserve the scene?", o: ["To keep work moving", "To protect evidence for the investigation", "To delete photos", "To save money"], a: 1, e: "Evidence shows what happened and why." },
        { q: "The 5-Whys method aims to find:", o: ["Who to blame", "The root cause in systems", "A quick fix only", "A cheaper contractor"], a: 1, e: "Keep asking why until you reach the underlying cause." },
        { q: "A near-miss should be:", o: ["Ignored", "Reported and learned from", "Hidden", "Only reported if costly"], a: 1, e: "Near misses are free lessons." }
      ]
    }
  ];

  /* ---------- Report and management templates ---------- */
  var SITE_AUTO = "site", DATE_AUTO = "today";
  var reportTemplates = [
    {
      id: "observation", title: "Safety Observation Report", desc: "Record an unsafe act, unsafe condition or good practice.",
      fields: [
        { k: "site", label: "Site", type: "text", auto: SITE_AUTO },
        { k: "date", label: "Date", type: "date", auto: DATE_AUTO },
        { k: "location", label: "Exact location", type: "text" },
        { k: "observer", label: "Observer", type: "text" },
        { k: "type", label: "Type", type: "select", opts: ["Unsafe condition", "Unsafe act", "Good practice"] },
        { k: "what", label: "What I saw (facts)", type: "textarea" },
        { k: "why", label: "Why it matters", type: "textarea" },
        { k: "risk", label: "Risk level", type: "select", opts: ["Low", "Medium", "High", "Extreme"] },
        { k: "now", label: "Immediate action taken", type: "textarea" },
        { k: "fix", label: "Fix required, owner and due date", type: "textarea" }
      ],
      body: "SAFETY OBSERVATION REPORT\nSite: {{site}}\nDate: {{date}}\nLocation: {{location}}\nObserver: {{observer}}\nType: {{type}}\nRisk level: {{risk}}\n\nWhat I saw:\n{{what}}\n\nWhy it matters:\n{{why}}\n\nImmediate action taken:\n{{now}}\n\nFix required (owner and due date):\n{{fix}}"
    },
    {
      id: "ncr", title: "Non-Conformance Report", desc: "Formal notice to a contractor of a failure to meet a requirement.",
      fields: [
        { k: "ref", label: "Reference", type: "text" },
        { k: "site", label: "Site", type: "text", auto: SITE_AUTO },
        { k: "date", label: "Date", type: "date", auto: DATE_AUTO },
        { k: "contractor", label: "Contractor / company", type: "text" },
        { k: "location", label: "Location / activity", type: "text" },
        { k: "req", label: "Requirement not met (document, clause)", type: "textarea" },
        { k: "desc", label: "Description of non-conformance", type: "textarea" },
        { k: "evidence", label: "Evidence (photos, records)", type: "textarea" },
        { k: "action", label: "Corrective action required", type: "textarea" },
        { k: "due", label: "Deadline", type: "date" },
        { k: "by", label: "Issued by", type: "text" }
      ],
      body: "NON-CONFORMANCE REPORT\nReference: {{ref}}\nSite: {{site}}\nDate: {{date}}\nContractor: {{contractor}}\nLocation / activity: {{location}}\n\nRequirement not met:\n{{req}}\n\nDescription:\n{{desc}}\n\nEvidence:\n{{evidence}}\n\nCorrective action required:\n{{action}}\nDeadline: {{due}}\n\nIssued by: {{by}}\nReceived by (contractor): ____________  Date: ________"
    },
    {
      id: "stopwork", title: "Stop Work Notice", desc: "Issue when work must stop until a hazard is controlled.",
      fields: [
        { k: "site", label: "Site", type: "text", auto: SITE_AUTO },
        { k: "date", label: "Date", type: "date", auto: DATE_AUTO },
        { k: "time", label: "Time", type: "text", ph: "e.g. 10:40" },
        { k: "activity", label: "Location / activity stopped", type: "text" },
        { k: "to", label: "Issued to (supervisor / company)", type: "text" },
        { k: "by", label: "Issued by", type: "text" },
        { k: "hazard", label: "Hazard and reason for stopping", type: "textarea" },
        { k: "resume", label: "Conditions to resume work", type: "textarea" }
      ],
      body: "STOP WORK NOTICE\nSite: {{site}}\nDate: {{date}}   Time: {{time}}\nLocation / activity: {{activity}}\nIssued to: {{to}}\nIssued by: {{by}}\n\nHazard and reason:\n{{hazard}}\n\nConditions to resume:\n{{resume}}\n\nWork may restart only when the above conditions are met and agreed by both parties.\nAcknowledged (supervisor): ____________  Time: ________\nCleared to resume (issuer): ____________  Time: ________"
    },
    {
      id: "incidentnotice", title: "Initial Incident Notification", desc: "First message to management after an incident.",
      fields: [
        { k: "site", label: "Site", type: "text", auto: SITE_AUTO },
        { k: "date", label: "Date", type: "date", auto: DATE_AUTO },
        { k: "time", label: "Time of incident", type: "text" },
        { k: "location", label: "Location", type: "text" },
        { k: "kind", label: "Type", type: "select", opts: ["Injury", "Fatality", "Fire", "Dangerous occurrence", "Property damage", "Environmental", "Near miss"] },
        { k: "people", label: "People affected", type: "text" },
        { k: "what", label: "What happened (facts so far)", type: "textarea" },
        { k: "actions", label: "Immediate actions taken", type: "textarea" },
        { k: "notified", label: "Who has been notified (police, ambulance, authority)", type: "textarea" },
        { k: "reporter", label: "Reported by and contact number", type: "text" }
      ],
      body: "INITIAL INCIDENT NOTIFICATION\nSite: {{site}}\nDate: {{date}}   Time: {{time}}\nLocation: {{location}}\nType: {{kind}}\nPeople affected: {{people}}\n\nWhat happened (facts so far):\n{{what}}\n\nImmediate actions:\n{{actions}}\n\nNotified:\n{{notified}}\n\nReported by: {{reporter}}\n\nNote: confirm the required timelines and forms for MOHRE, Dubai Municipality and the zone authority. A full investigation will follow."
    },
    {
      id: "dailyreport", title: "Daily HSE Report", desc: "End-of-day summary for the site manager.",
      fields: [
        { k: "site", label: "Site", type: "text", auto: SITE_AUTO },
        { k: "date", label: "Date", type: "date", auto: DATE_AUTO },
        { k: "weather", label: "Weather / heat flag", type: "text" },
        { k: "manpower", label: "Manpower on site", type: "text" },
        { k: "activities", label: "Main activities", type: "textarea" },
        { k: "permits", label: "Permits issued and closed", type: "textarea" },
        { k: "tbt", label: "Toolbox talk topic and attendance", type: "text" },
        { k: "obs", label: "Observations and defects", type: "textarea" },
        { k: "events", label: "Incidents / near misses", type: "textarea" },
        { k: "actions", label: "Actions for tomorrow", type: "textarea" },
        { k: "by", label: "Prepared by", type: "text" }
      ],
      body: "DAILY HSE REPORT\nSite: {{site}}\nDate: {{date}}\nWeather / heat flag: {{weather}}\nManpower: {{manpower}}\n\nActivities:\n{{activities}}\n\nPermits:\n{{permits}}\n\nToolbox talk: {{tbt}}\n\nObservations and defects:\n{{obs}}\n\nIncidents / near misses:\n{{events}}\n\nActions for tomorrow:\n{{actions}}\n\nPrepared by: {{by}}"
    }
  ];

  var mgmtTemplates = [
    {
      id: "hseplan", title: "HSE Plan Outline", desc: "Section headings with prompts for a project HSE plan.",
      fields: [
        { k: "project", label: "Project name", type: "text" },
        { k: "client", label: "Client", type: "text" },
        { k: "contractor", label: "Contractor", type: "text" },
        { k: "location", label: "Location and authority (DM, Trakhees, other)", type: "text" }
      ],
      body: "HSE PLAN: {{project}}\nClient: {{client}}\nContractor: {{contractor}}\nLocation / authority: {{location}}\n\n1. Policy and commitment\n   - Signed HSE policy and objectives\n2. Organisation and responsibilities\n   - HSE team, registrations, authority to stop work\n3. Legal and client requirements\n   - UAE labour law HSE duties, Dubai Municipality, Civil Defense, Trakhees, RTA, DEWA, client standards\n4. Risk management\n   - Risk assessment method, register of high-risk activities, method statements\n5. Permit-to-work system\n   - Hot work, height, confined space, excavation, lifting, isolation\n6. Competence, induction and training\n   - Induction content, training matrix, toolbox talks\n7. Site rules and controls\n   - PPE, housekeeping, traffic, plant, electrical, fire, chemicals, working at height, excavations\n8. Heat stress and welfare\n   - Midday break arrangements (15 June to 15 September, 12:30 PM to 3:00 PM), hydration, rest areas\n9. Emergency preparedness\n   - Emergency response plan, drills, first aid, hospital and authority contacts\n10. Incident reporting and investigation\n   - Notification chain, timelines, investigation method, lessons learned\n11. Monitoring and inspection\n   - Daily, weekly and monthly inspections, audits, KPIs\n12. Subcontractor management\n   - Pre-qualification, onboarding, performance reviews\n13. Records and document control\n   - Registers, certificates, retention\n14. Review\n   - Plan review frequency and triggers"
    },
    {
      id: "erp", title: "Emergency Response Plan Outline", desc: "Key details and actions for site emergencies.",
      fields: [
        { k: "project", label: "Project / site", type: "text", auto: SITE_AUTO },
        { k: "address", label: "Site address and access gate", type: "text" },
        { k: "assembly", label: "Assembly point(s)", type: "text" },
        { k: "hospital", label: "Nearest hospital / clinic", type: "text" },
        { k: "lead", label: "Emergency coordinator and phone", type: "text" },
        { k: "wardens", label: "Fire wardens and first aiders", type: "textarea" }
      ],
      body: "EMERGENCY RESPONSE PLAN: {{project}}\nAddress / access: {{address}}\nAssembly point(s): {{assembly}}\nNearest hospital: {{hospital}}\nEmergency coordinator: {{lead}}\nFire wardens and first aiders:\n{{wardens}}\n\nEmergency numbers: Police 999, Ambulance 998, Civil Defense 997, DEWA 991, Dubai Municipality 800900, MOHRE 600590000\n\n1. Raise the alarm: how the alarm sounds and who is notified\n2. Call emergency services with exact location and directions to the gate\n3. Evacuate to the assembly point; headcount by supervisors\n4. First aid: treat within competence, do not move serious injuries unless in danger\n5. Fire: use extinguishers only if safe; wait for Civil Defense\n6. Rescue from height or confined space: only trained rescue team\n7. Utility strike: stop work, clear area, call the utility\n8. Heat illness: cool, call 998 for heat stroke\n9. Preserve the scene and notify management\n10. Drills: schedule, record and review"
    },
    {
      id: "monthly", title: "Monthly HSE Report (auto-filled)", desc: "Pulls KPI, action, document and checklist data from this app.",
      auto: "monthly",
      fields: [
        { k: "site", label: "Site", type: "text", auto: SITE_AUTO },
        { k: "month", label: "Month (YYYY-MM)", type: "text", auto: "month" },
        { k: "hours", label: "Man-hours worked", type: "text", auto: "kpi.hrs" },
        { k: "lti", label: "Lost time injuries", type: "text", auto: "kpi.lti" },
        { k: "tri", label: "Recordable injuries", type: "text", auto: "kpi.tri" },
        { k: "lost", label: "Lost days", type: "text", auto: "kpi.lost" },
        { k: "nm", label: "Near misses reported", type: "text", auto: "kpi.nm" },
        { k: "rates", label: "Rates (LTIFR / TRIR / severity)", type: "text", auto: "kpi.rates" },
        { k: "actions", label: "Corrective actions (open / overdue)", type: "text", auto: "actions.sum" },
        { k: "docs", label: "Documents expired / due soon", type: "text", auto: "docs.sum" },
        { k: "tbts", label: "Toolbox talks delivered", type: "text", auto: "tbt.count" },
        { k: "highlights", label: "Highlights and good practice", type: "textarea" },
        { k: "concerns", label: "Concerns and plans for next month", type: "textarea" },
        { k: "by", label: "Prepared by", type: "text" }
      ],
      body: "MONTHLY HSE REPORT\nSite: {{site}}\nMonth: {{month}}\n\nPERFORMANCE\nMan-hours: {{hours}}\nLost time injuries: {{lti}}\nRecordable injuries: {{tri}}\nLost days: {{lost}}\nNear misses reported: {{nm}}\nRates: {{rates}}\n\nMANAGEMENT\nCorrective actions: {{actions}}\nDocuments: {{docs}}\nToolbox talks delivered: {{tbts}}\n\nHighlights:\n{{highlights}}\n\nConcerns and plans for next month:\n{{concerns}}\n\nPrepared by: {{by}}"
    },
    {
      id: "investigation", title: "Investigation Report", desc: "Full incident investigation write-up. Can pull from your 5-Whys and fishbone.",
      auto: "investigation",
      fields: [
        { k: "title", label: "Incident title", type: "text" },
        { k: "site", label: "Site", type: "text", auto: SITE_AUTO },
        { k: "date", label: "Date of incident", type: "date", auto: DATE_AUTO },
        { k: "location", label: "Location", type: "text" },
        { k: "people", label: "People involved (roles only if possible)", type: "text" },
        { k: "summary", label: "Summary of events", type: "textarea" },
        { k: "immediate", label: "Immediate causes", type: "textarea", auto: "inv.immediate" },
        { k: "root", label: "Root causes", type: "textarea", auto: "inv.root" },
        { k: "contrib", label: "Contributing factors (fishbone)", type: "textarea", auto: "inv.fish" },
        { k: "corrective", label: "Corrective and preventive actions (owner, date)", type: "textarea" },
        { k: "lessons", label: "Lessons to share", type: "textarea" },
        { k: "by", label: "Investigation team", type: "text" }
      ],
      body: "INCIDENT INVESTIGATION REPORT\nTitle: {{title}}\nSite: {{site}}\nDate: {{date}}\nLocation: {{location}}\nPeople involved: {{people}}\n\nSummary of events:\n{{summary}}\n\nImmediate causes:\n{{immediate}}\n\nRoot causes:\n{{root}}\n\nContributing factors:\n{{contrib}}\n\nCorrective and preventive actions:\n{{corrective}}\n\nLessons to share:\n{{lessons}}\n\nInvestigation team: {{by}}"
    }
  ];

  /* ---------- Site induction ---------- */
  var induction = {
    topics: [
      "Site rules and who is in charge",
      "Main hazards on this site and how they are controlled",
      "Emergency alarm, assembly point, first aid and emergency numbers (999, 998, 997)",
      "Required PPE and where to get it",
      "Permit-to-work and restricted areas",
      "Reporting injuries, near misses and unsafe conditions",
      "Stop-work authority: anyone can stop unsafe work",
      "Heat stress, drinking water, rest areas and the Midday Break (15 June to 15 September, 12:30 PM to 3:00 PM)",
      "Welfare facilities, smoking and prohibited items",
      "Traffic, plant and pedestrian routes",
      "Environmental rules: waste, spills, dust and noise",
      "Site access, ID and security"
    ],
    rules: [
      { en: "Wear the required PPE at all times.", ar: "ارتدِ معدات الوقاية المطلوبة طوال الوقت.", hi: "हर समय ज़रूरी PPE पहनें।", ur: "ہر وقت ضروری حفاظتی سامان (PPE) پہنیں۔" },
      { en: "Do not enter work areas without induction and, where needed, a permit.", ar: "لا تدخل مناطق العمل دون تدريب تعريفي وتصريح عند الحاجة.", hi: "इंडक्शन और ज़रूरत पड़ने पर परमिट के बिना काम के क्षेत्र में प्रवेश न करें।", ur: "انڈکشن اور ضرورت ہو تو پرمٹ کے بغیر کام کے علاقے میں داخل نہ ہوں۔" },
      { en: "Report every injury, near miss and unsafe condition immediately.", ar: "أبلغ فورًا عن أي إصابة أو حادث وشيك أو حالة غير آمنة.", hi: "हर चोट, नियर-मिस या असुरक्षित स्थिति की तुरंत सूचना दें।", ur: "ہر چوٹ، نیئر مس یا غیر محفوظ حالت کی فوراً اطلاع دیں۔" },
      { en: "Know the emergency exits and assembly point. Emergency numbers: 999, 998, 997.", ar: "اعرف مخارج الطوارئ ونقطة التجمع، وأرقام الطوارئ 999 و998 و997.", hi: "आपातकालीन निकास और असेंबली पॉइंट जानें; आपातकालीन नंबर 999, 998, 997।", ur: "ایمرجنسی راستے اور اسمبلی پوائنٹ جانیں؛ ایمرجنسی نمبر 999، 998، 997۔" },
      { en: "You have the right to stop unsafe work.", ar: "من حقك إيقاف أي عمل غير آمن.", hi: "असुरक्षित काम रोकना आपका अधिकार है।", ur: "غیر محفوظ کام روکنا آپ کا حق ہے۔" }
    ]
  };

  /* ---------- Multilingual toolbox talk key messages (3 each) ---------- */
  var tbtLang = {
    "tbt-heat": {
      ar: ["اشرب الماء كل 20 إلى 30 دقيقة حتى لو لم تشعر بالعطش.", "خذ استراحة في الظل، وأخبر مشرفك فورًا إذا شعرت بدوار أو صداع أو غثيان.", "لا عمل تحت أشعة الشمس المباشرة من 12:30 إلى 3:00 عصرًا من 15 يونيو إلى 15 سبتمبر."],
      hi: ["प्यास न लगे तब भी हर 20-30 मिनट में पानी पिएँ।", "छाया में आराम करें; चक्कर, सिरदर्द या मतली हो तो तुरंत सुपरवाइज़र को बताएँ।", "15 जून से 15 सितंबर तक दोपहर 12:30 से 3:00 बजे तक सीधी धूप में काम नहीं होगा।"],
      ur: ["پیاس نہ لگے تب بھی ہر 20 سے 30 منٹ میں پانی پئیں۔", "سائے میں آرام کریں؛ چکر، سر درد یا متلی ہو تو فوراً سپروائزر کو بتائیں۔", "15 جون سے 15 ستمبر تک دوپہر 12:30 سے 3:00 بجے تک براہِ راست دھوپ میں کام نہیں ہوگا۔"]
    },
    "tbt-fall": {
      ar: ["استخدم الدرابزين والأغطية أولًا، ثم حزام الأمان.", "افحص الحزام والحبل قبل كل استخدام، ولا تستخدمه إذا كان تالفًا.", "لا تُزِل حواجز الحماية بدون إذن."],
      hi: ["पहले रेलिंग और कवर लगाएँ, फिर सेफ्टी हार्नेस।", "हर उपयोग से पहले हार्नेस और लैनयार्ड जाँचें; खराब हो तो इस्तेमाल न करें।", "अनुमति के बिना सुरक्षा रेलिंग न हटाएँ।"],
      ur: ["پہلے ریلنگ اور کور لگائیں، پھر سیفٹی ہارنس۔", "ہر استعمال سے پہلے ہارنس اور لینیارڈ چیک کریں؛ خراب ہو تو استعمال نہ کریں۔", "اجازت کے بغیر حفاظتی ریلنگ نہ ہٹائیں۔"]
    },
    "tbt-excavation": {
      ar: ["لا تدخل حفرة غير مدعومة أو لم يتم فحصها.", "أبعد التربة والمعدات عن حافة الحفرة.", "اخرج فورًا إذا رأيت تشققات أو انهيار تربة."],
      hi: ["बिना सपोर्ट या बिना जाँच वाली खाई में प्रवेश न करें।", "मिट्टी और मशीनें खाई के किनारे से दूर रखें।", "दरारें या मिट्टी खिसकती दिखे तो तुरंत बाहर निकलें।"],
      ur: ["بغیر سپورٹ یا بغیر معائنہ کھدائی میں داخل نہ ہوں۔", "مٹی اور مشینیں کھدائی کے کنارے سے دور رکھیں۔", "دراڑیں یا مٹی کھسکتی دکھائی دے تو فوراً باہر نکل جائیں۔"]
    },
    "tbt-manual": {
      ar: ["فكّر قبل الرفع: الوزن والمسار والمكان.", "اطلب المساعدة أو استخدم معدات الرفع للأحمال الثقيلة.", "حافظ على ظهرك مستقيمًا وثنِّ ركبتيك، وأبلغ عن أي ألم مبكرًا."],
      hi: ["उठाने से पहले सोचें: वज़न, रास्ता और रखने की जगह।", "भारी सामान के लिए मदद लें या मशीन का उपयोग करें।", "पीठ सीधी रखें, घुटने मोड़ें, और दर्द हो तो जल्दी बताएँ।"],
      ur: ["اٹھانے سے پہلے سوچیں: وزن، راستہ اور رکھنے کی جگہ۔", "بھاری سامان کے لیے مدد لیں یا مشین استعمال کریں۔", "کمر سیدھی رکھیں، گھٹنے موڑیں، اور درد ہو تو جلد بتائیں۔"]
    },
    "tbt-fire": {
      ar: ["أطلق الإنذار واتصل بالرقم 997 عند أي حريق.", "لا تكافح إلا الحريق الصغير وفي وجود طريق هروب واضح.", "اسحب المسمار، صوّب نحو قاعدة النار، اضغط المقبض، ثم حرّك من جانب إلى آخر."],
      hi: ["किसी भी आग पर अलार्म बजाएँ और 997 पर कॉल करें।", "केवल छोटी आग से लड़ें और जब बाहर निकलने का रास्ता साफ़ हो।", "पिन खींचें, आग की जड़ पर निशाना लगाएँ, हैंडल दबाएँ, दाएँ-बाएँ घुमाएँ।"],
      ur: ["کسی بھی آگ پر الارم بجائیں اور 997 پر کال کریں۔", "صرف چھوٹی آگ سے لڑیں اور جب نکلنے کا راستہ صاف ہو۔", "پن کھینچیں، آگ کی جڑ پر نشانہ لگائیں، ہینڈل دبائیں، دائیں بائیں حرکت دیں۔"]
    },
    "tbt-electrical": {
      ar: ["اعتبر كل كابل تحت الجهد حتى يثبت عكس ذلك.", "افحص الأسلاك والأدوات قبل الاستخدام، وأوقف التالف.", "لا يعمل على الأنظمة الكهربائية إلا الكهربائي المصرّح له."],
      hi: ["हर केबल को तब तक चालू मानें जब तक बंद साबित न हो।", "इस्तेमाल से पहले तार और औज़ार जाँचें; खराब हों तो हटा दें।", "बिजली के सिस्टम पर केवल अधिकृत इलेक्ट्रीशियन काम करे।"],
      ur: ["ہر کیبل کو اس وقت تک چالو سمجھیں جب تک بند ثابت نہ ہو۔", "استعمال سے پہلے تار اور اوزار چیک کریں؛ خراب ہوں تو ہٹا دیں۔", "بجلی کے نظام پر صرف مجاز الیکٹریشن کام کرے۔"]
    },
    "tbt-confined": {
      ar: ["لا دخول بدون تصريح وفحص للغازات.", "يبقى مراقب خارج المكان دائمًا.", "لا تدخل للإنقاذ؛ اتصل بفريق الإنقاذ المدرّب."],
      hi: ["बिना परमिट और गैस जाँच के प्रवेश नहीं।", "एक अटेंडेंट हमेशा बाहर रहे।", "बचाव के लिए अंदर न जाएँ; प्रशिक्षित रेस्क्यू टीम को बुलाएँ।"],
      ur: ["پرمٹ اور گیس ٹیسٹ کے بغیر داخلہ نہیں۔", "ایک نگران ہمیشہ باہر رہے۔", "بچانے کے لیے اندر نہ جائیں؛ تربیت یافتہ ریسکیو ٹیم کو بلائیں۔"]
    },
    "tbt-lifting": {
      ar: ["لا يوجّه الرفع إلا عامل ربط وإشارة مدرّب.", "افحص الأحبال والخطافات قبل الاستخدام.", "لا تقف تحت حمل معلّق أبدًا."],
      hi: ["लिफ्टिंग का निर्देश केवल प्रशिक्षित रिगर और सिग्नलर दें।", "इस्तेमाल से पहले स्लिंग और हुक जाँचें।", "लटके हुए भार के नीचे कभी न खड़े हों।"],
      ur: ["لفٹنگ کی ہدایت صرف تربیت یافتہ رِگر اور سگنل مین دے۔", "استعمال سے پہلے سلنگ اور ہُک چیک کریں۔", "لٹکے ہوئے بوجھ کے نیچے کبھی نہ کھڑے ہوں۔"]
    }
  };

  var tpiPresets = ["Third-party inspection (TPI) certificate", "Crane annual third-party examination certificate", "Lifting gear (slings, shackles, hooks) examination", "Forklift / MEWP inspection certificate", "Scaffold third-party inspection", "Pressure vessel / compressor inspection", "Fire extinguisher service record", "Operator licence / competency card"];
  var docCategories = ["TPI & Lifting / Equipment", "Lifting gear certificate", "Crane / plant certificate", "Medical fitness", "Training / competency", "Permit / NOC", "Licence / registration", "Insurance", "Calibration", "Other"];
  var contractorCriteria = [
    { k: "ppe", label: "PPE compliance" },
    { k: "house", label: "Housekeeping" },
    { k: "permits", label: "Permits and method statements" },
    { k: "training", label: "Training and competency" },
    { k: "response", label: "Response to actions and incidents" }
  ];

  return {
    guides: guides, first90: first90, glossary: glossary, authority: authority, quizzes: quizzes,
    reportTemplates: reportTemplates, mgmtTemplates: mgmtTemplates, induction: induction, tbtLang: tbtLang,
    docCategories: docCategories, tpiPresets: tpiPresets, contractorCriteria: contractorCriteria
  };
})();
