/* 2026 Dubai Safety Officer Working Guide - structured content module.
   Reference/field-aid content. Always verify against the current official
   documents issued by Dubai Municipality, Dubai Civil Defense, Trakhees/PCFC,
   MoHRE and your project's approved HSE plan. */
window.HSE_DATA = (function () {
  "use strict";

  var meta = {
    version: "2026.1",
    reviewed: "November 2026",
    disclaimer:
      "Field-aid summary only. It does not replace the official codes, your project HSE plan, " +
      "authority approvals or competent-person judgement. Verify against the current official source."
  };

  var emergency = [
    { id: "police", name: "Dubai Police", number: "999", note: "Police / general emergency", tone: "danger" },
    { id: "ambulance", name: "Ambulance", number: "998", note: "Medical emergency (DCAS)", tone: "danger" },
    { id: "civil-defense", name: "Dubai Civil Defense", number: "997", note: "Fire, rescue, hazmat", tone: "danger" },
    { id: "dewa", name: "DEWA", number: "991", note: "Electricity / water failure", tone: "warning" },
    { id: "dm", name: "Dubai Municipality", number: "800900", note: "DM helpline", tone: "info" },
    { id: "mohre", name: "MOHRE", number: "600590000", note: "Workplace incidents & midday-break violations", tone: "info" }
  ];

  var regulatory = [
    {
      id: "reg-dm",
      title: "Dubai Municipality (DM) - Construction Safety & OSH",
      badge: "DM",
      summary: "Core site safety framework for construction in Dubai (outside free zones that run their own regime).",
      points: [
        "Contractor must appoint a competent HSE team scaled to project size and risk, with qualified, registered Safety Officers/Engineers as required by the DM code.",
        "A project-specific HSE Plan / Construction Safety Management Plan must be approved before mobilisation and kept current on site.",
        "Risk assessments (HIRA) and method statements must exist for all high-risk activities before work starts.",
        "Permit-to-Work is required for hot work, confined space, work at height, excavation, lifting and electrical isolation.",
        "Worker induction, competency evidence (e.g. rigger, banksman, scaffolder, operator) and PPE issue records must be available for inspection.",
        "Accidents, dangerous occurrences and fatalities must be notified and investigated; keep the incident register up to date.",
        "Labour accommodation has separate DM OSH requirements, including health & safety officer certification schemes."
      ],
      verify: "Check the current DM Technical Guidelines list and the latest DM circulars for your project type."
    },
    {
      id: "reg-dcd",
      title: "Dubai Civil Defense (DCD) - UAE Fire & Life Safety Code",
      badge: "DCD",
      summary: "Fire and life safety essentials during construction and operation.",
      points: [
        "Temporary fire protection on site: extinguishers at hot work, stores, generators and fuel areas; clear access for fire engines.",
        "Maintain emergency escape routes, assembly points and a tested site emergency plan with named fire wardens.",
        "Flammable and combustible materials stored in approved, ventilated, signed stores, segregated from ignition sources.",
        "Fire detection, alarms and fire-fighting systems must be commissioned and approved by DCD before occupancy.",
        "Keep fire-fighting systems in service; never leave impairments without a fire watch and compensating measures.",
        "Hot work needs a permit, a fire watch during and after work, and removal or protection of combustibles."
      ],
      verify: "Confirm current DCD approvals, certified equipment and inspection requirements for your building type."
    },
    {
      id: "reg-trakhees",
      title: "Trakhees (PCFC) / EHS Dubai",
      badge: "PCFC",
      summary: "Applies in PCFC-regulated zones (e.g. Jebel Ali, Dubai Maritime City, Dubai Investment Park).",
      points: [
        "Contractors must follow the Trakhees EHS regulations and construction safety guidelines for their zone.",
        "Accidents must be notified to Trakhees using the authority's accident notification procedure and form, followed by an investigation report.",
        "Registered EHS permits and competent EHS personnel are required for industrial operations.",
        "Occupational health & safety regulation for industrial operations (PCFC-TRK-EHS-IO-REG-04) covers medical surveillance, records and accident/incident records.",
        "Expect inspections; keep the HSE file, permits, certificates and training records ready."
      ],
      verify: "Use the Trakhees online portal and current notification procedure for exact timings and forms."
    },
    {
      id: "reg-rta-dewa",
      title: "RTA & DEWA Site Safety Highlights",
      badge: "RTA/DEWA",
      summary: "Work near roads and utilities needs authority approvals and specific controls.",
      points: [
        "RTA: approved Traffic Management Plan and permits for works affecting roads; trained flaggers, barriers, signage and high-visibility PPE.",
        "RTA: segregate pedestrians and plant, control reversing with banksmen, and keep site access points safe.",
        "DEWA: obtain utility drawings and NOCs, trace and mark services, and hand-dig near live services.",
        "DEWA: electrical isolation and testing only by authorised persons; maintain safe distances from overhead lines.",
        "Report utility strikes immediately, stop work, keep people clear and call the utility emergency number."
      ],
      verify: "Confirm NOC, permit and clearance requirements with RTA and DEWA for each work location."
    },
    {
      id: "reg-labour",
      title: "UAE Federal Decree-Law No. 33 of 2021 (Labour Law) - HSE Duties",
      badge: "Federal",
      summary: "Employer and worker responsibilities for occupational health and safety.",
      points: [
        "Employer duties: provide a safe workplace, suitable PPE at no cost to the worker, training, supervision and safety information.",
        "Employer duties: report work injuries and occupational diseases to MOHRE and ensure treatment and compensation as required.",
        "Worker duties: follow safety rules, use PPE and equipment properly, and report hazards, injuries and unsafe conditions.",
        "Ministerial Resolution No. 44 of 2022 covers occupational health and safety and labour accommodation.",
        "Ministerial Resolution No. 657 of 2022 covers rules for handling work injuries and occupational diseases."
      ],
      verify: "Check the MOHRE website for the current text and any amendments."
    },
    {
      id: "reg-midday",
      title: "UAE Summer Midday Break (Occupational Heat Stress Prevention Policy)",
      badge: "MOHRE",
      summary: "Confirmed for 2026: 15 June to 15 September, daily 12:30 PM to 3:00 PM (22nd consecutive year).",
      points: [
        "Work under direct sunlight and in open areas is banned between 12:30 PM and 3:00 PM from 15 June to 15 September.",
        "Employers must post a clear schedule of working hours and provide shaded rest areas, drinking water and cooling arrangements.",
        "Exempted work is limited to essential activities that cannot be stopped; follow all heat-safety rules even when exempt.",
        "Reported penalty: fines of AED 5,000 per worker, up to AED 50,000 for multiple violations, plus possible file downgrade or suspension.",
        "Report violations to MOHRE on 600590000, through its website or its smart app.",
        "The policy is outside the 2026 window now; plan your 2027 schedule early using the same dates, and confirm the announcement each June."
      ],
      verify: "MOHRE announces the policy each year; confirm the 2027 dates and exemptions when published."
    }
  ];

  var heatFlags = [
    { level: 1, name: "Green", color: "#2e7d32", range: "Heat index below 27 C", action: "Normal work. Provide water and shade. Encourage regular drinking." },
    { level: 2, name: "Yellow", color: "#b58900", range: "Heat index 27 - 32 C", action: "Caution. Remind workers to drink water every 20-30 minutes. Watch new and unacclimatised workers." },
    { level: 3, name: "Orange", color: "#c2570c", range: "Heat index 32 - 41 C", action: "High risk. Work-rest cycles, frequent water and electrolyte breaks, shaded rest, buddy checks, schedule heavy tasks early." },
    { level: 4, name: "Red", color: "#b3261e", range: "Heat index 41 - 54 C", action: "Very high risk. Only essential work. Strict work-rest cycles, supervisor on watch, cooling station, emergency plan ready." },
    { level: 5, name: "Black", color: "#3b3b3b", range: "Heat index above 54 C", action: "Extreme. Stop non-essential outdoor work. Move to cooled areas." }
  ];

  var heatSymptoms = [
    { name: "Heat cramps", signs: "Muscle spasms, heavy sweating.", action: "Rest in shade, drink water/electrolytes, gentle stretching." },
    { name: "Heat exhaustion", signs: "Heavy sweating, weakness, headache, nausea, cool clammy skin.", action: "Move to cool shade, loosen clothing, cool the body, sip water. Call 998 if not improving quickly." },
    { name: "Heat stroke (EMERGENCY)", signs: "Confusion, slurred speech, hot dry or damp skin, collapse, seizures.", action: "Call 998 immediately. Cool the person aggressively (cold water, ice packs to neck, armpits, groin). Do not give fluids if unconscious." }
  ];

  var checklists = [
    {
      id: "cl-site-daily", title: "Site Inspection", freq: "Daily",
      items: [
        "Site access controlled, induction records current for all workers present",
        "Housekeeping: walkways clear, waste segregated, no trip hazards",
        "Edge protection, floor openings covered and signed",
        "Barricades and warning signs in place for all open hazards",
        "Lighting adequate in work areas and escape routes",
        "Emergency exits, assembly point and fire extinguishers accessible",
        "First-aid box stocked and first aider on site",
        "Permits to work valid and displayed at point of work",
        "Plant and vehicles inspected, banksmen assigned for reversing",
        "Toolbox talk delivered and attendance recorded"
      ]
    },
    {
      id: "cl-scaffold-weekly", title: "Scaffolding", freq: "Weekly",
      items: [
        "Scaffold tagged (green/red) and inspection within the required period",
        "Base plates and sole boards sound, no undermining",
        "Standards plumb, ledgers and transoms in place and tight",
        "Bracing complete and ties at specified intervals",
        "Platforms fully boarded, no gaps, properly secured",
        "Guardrails, mid-rails and toe boards in place",
        "Safe access via stair tower or fixed ladder, not climbing frames",
        "Load limit displayed and not exceeded",
        "Erected and altered only by competent scaffolders"
      ]
    },
    {
      id: "cl-excavation-daily", title: "Excavation & Trenching", freq: "Daily",
      items: [
        "Services located, marked and hand-dug where required (DEWA/others)",
        "Sides sloped, benched or shored for depth and soil type",
        "Spoil and plant kept back from the excavation edge",
        "Barriers and warning signs around the excavation",
        "Safe access/egress (ladder within 7.5 m travel) in place",
        "Water, gas and oxygen checked in deep excavations as needed",
        "Inspection by competent person before entry and after rain or change",
        "Dewatering controlled and shoring checked"
      ]
    },
    {
      id: "cl-lifting-daily", title: "Lifting / Crane", freq: "Daily",
      items: [
        "Lifting plan approved and communicated to the lift team",
        "Crane and accessories have valid third-party certification",
        "Operator, rigger and signaller competent and authorised",
        "Ground conditions assessed, outriggers fully extended on firm mats",
        "Load weight and radius checked against load chart",
        "Wind speed checked against limits before and during lifts",
        "Exclusion zone established, no one under suspended loads",
        "Slings, shackles and hooks inspected and tagged",
        "Safe distance from overhead power lines confirmed"
      ]
    },
    {
      id: "cl-loto-weekly", title: "Electrical Safety & LOTO", freq: "Weekly",
      items: [
        "Temporary electrical boards fitted with RCDs, tested regularly",
        "Cables elevated or protected, no damaged insulation",
        "Tools and leads inspected and colour-tagged for the period",
        "Distribution boards locked, labelled and weather protected",
        "Isolation points identified, locks and tags available",
        "LOTO applied, verified dead and recorded before work",
        "Only authorised electricians work on live systems with permit",
        "Earthing and bonding verified for generators and temporary supplies"
      ]
    },
    {
      id: "cl-fire-weekly", title: "Fire Safety", freq: "Weekly",
      items: [
        "Extinguishers in date, charged, signed and unobstructed",
        "Fire alarm or manual call points tested and audible",
        "Hot work permits issued and fire watch assigned",
        "Combustible materials stored away from ignition sources",
        "Flammable liquids in approved cabinets, signed and ventilated",
        "Emergency routes clear and signs illuminated",
        "Fire drill carried out within the planned interval",
        "Access for fire engines kept clear"
      ]
    },
    {
      id: "cl-welfare-heat", title: "Welfare & Heat Stress", freq: "Daily",
      items: [
        "Cool, clean drinking water available near all work areas",
        "Shaded and cooled rest areas provided and used",
        "Midday break schedule posted and followed (15 Jun - 15 Sep)",
        "Heat flag level checked and displayed for the day",
        "Work-rest cycles applied for the current heat flag",
        "Supervisors trained to recognise heat illness and buddy system active",
        "Clean toilets, hand-washing, and eating areas available",
        "Electrolyte supplies and first-aid for heat illness ready"
      ]
    },
    {
      id: "cl-ppe-daily", title: "PPE Compliance", freq: "Daily",
      items: [
        "Safety helmets worn, in good condition, chin straps where required",
        "Safety footwear with toe protection and midsole worn",
        "High-visibility vests/clothing worn and clean",
        "Eye protection used for cutting, grinding, chemicals and dust",
        "Hearing protection in signed noise areas",
        "Gloves appropriate to the task",
        "Full body harnesses inspected, double lanyards with shock absorbers",
        "Respiratory protection fit-tested where required"
      ]
    },
    {
      id: "cl-monthly-mgmt", title: "Monthly HSE Management Review", freq: "Monthly",
      items: [
        "Incident, near-miss and observation statistics reviewed",
        "Corrective actions closed or tracked with dates",
        "Third-party certificates for lifting gear and equipment verified",
        "Training matrix and induction records updated",
        "Emergency drill and equipment tests recorded",
        "Subcontractor HSE performance reviewed",
        "Risk assessments reviewed for changed conditions",
        "Authority inspection findings closed out"
      ]
    }
  ];

  var ptw = [
    {
      id: "ptw-hot", title: "Hot Work",
      controls: [
        "Remove or protect combustibles within the work area (typically 11 m radius as good practice)",
        "Fire extinguisher at hand and fire watch during work and for at least 30 minutes after",
        "Gas cylinders secured upright with flashback arrestors fitted",
        "Check atmosphere where flammable vapours may be present",
        "Spark containment: fire blankets, screens, covered openings"
      ],
      verify: ["Permit issued and signed by authorised issuer", "Area inspected and cleared", "Welder/operator competent", "Fire watch briefed"],
      stop: ["Smell of gas or flammable vapour", "Combustibles cannot be protected", "Fire watch absent", "Alarm sounds or conditions change"]
    },
    {
      id: "ptw-height", title: "Working at Height",
      controls: [
        "Eliminate work at height where possible; prefer scaffolds and MEWPs over ladders",
        "Edge protection and covered openings; harness only when collective protection is not practicable",
        "Full body harness, double lanyard with energy absorber, anchored above head where possible",
        "Rescue plan for suspended persons, trained rescuers on site",
        "Prevent falling objects: toe boards, tool lanyards, exclusion zones below",
        "Stop work for high wind, lightning or poor visibility"
      ],
      verify: ["Equipment inspected and tagged", "Workers trained and medically fit", "Anchor points rated", "Rescue plan briefed"],
      stop: ["Harness or anchor not suitable", "Edge protection removed or missing", "Adverse weather", "Rescue not possible"]
    },
    {
      id: "ptw-confined", title: "Confined Space Entry",
      controls: [
        "Avoid entry if the task can be done from outside",
        "Isolate all energy, process and material inflows (lock and tag)",
        "Test atmosphere before entry and monitor continuously: oxygen, flammables, toxics",
        "Forced ventilation and communications established",
        "Standby attendant outside at all times with entry log",
        "Rescue plan and equipment ready; no attempted rescue without trained team and breathing apparatus"
      ],
      verify: ["Gas tests recorded and in range", "Isolations proven", "Entrants and attendant trained", "Rescue team on standby"],
      stop: ["Gas alarm", "Attendant leaves", "Ventilation fails", "Any entrant feels unwell"]
    },
    {
      id: "ptw-excavation", title: "Excavation & Trenching",
      controls: [
        "Check drawings, scan and mark services; hand dig near live services",
        "Shore, slope or bench the sides; competent person inspects",
        "Edge barriers, safe access and keep plant and spoil back from the edge",
        "Test atmosphere in deep excavations if contamination is possible",
        "Control water ingress and groundwater"
      ],
      verify: ["Service drawings reviewed", "Shoring design/standard available", "Inspection recorded before entry", "Access/egress in place"],
      stop: ["Cracks, bulging or collapse signs", "Unexpected service found", "Heavy rain or flooding", "Shoring damaged"]
    },
    {
      id: "ptw-lifting", title: "Lifting Operations",
      controls: [
        "Approved lift plan for the specific lift; critical lifts need senior approval",
        "Competent crane operator, appointed person, rigger and signaller",
        "Certified crane and accessories; check load chart, radius and ground",
        "Wind speed limits applied per manufacturer's manual",
        "Exclusion zone and barriers; nobody under the load",
        "Tag lines used for control; do not lift people unless the equipment is designed for it"
      ],
      verify: ["Certificates valid", "Load weight confirmed", "Ground bearing checked", "Signals agreed"],
      stop: ["Wind above limit", "Load or radius exceeds chart", "Communication lost", "People enter exclusion zone"]
    },
    {
      id: "ptw-loto", title: "Electrical Isolation (LOTO)",
      controls: [
        "Identify all sources, isolate, then lock and tag at the isolation point",
        "Test dead with an approved tester (test-prove-test) before touching",
        "Each worker applies their own personal lock",
        "Discharge stored energy and earth where required",
        "Work only by authorised persons; live work only with specific permit and controls",
        "Restore only after all locks removed by their owners and area cleared"
      ],
      verify: ["Isolation points listed", "Zero energy proven", "Personal locks applied", "Communication to affected staff"],
      stop: ["Voltage detected", "Lock missing or removed", "Scope changes", "Unknown or unlabelled supply"]
    }
  ];

  var tbt = [
    {
      id: "tbt-heat", title: "Heat Stress", minutes: 5,
      points: [
        "Why it matters: heat illness can go from tired to life-threatening quickly.",
        "Drink water every 20-30 minutes even if you do not feel thirsty.",
        "Take rest breaks in shade and follow the work-rest schedule.",
        "Know the signs: dizziness, headache, nausea, cramps, confusion.",
        "Look after your buddy; tell your supervisor immediately if someone looks unwell.",
        "Midday break: no work under direct sun 12:30-3:00 PM from 15 Jun to 15 Sep."
      ],
      ask: "What are the first signs of heat exhaustion, and where is the nearest cooling area?"
    },
    {
      id: "tbt-fall", title: "Fall Protection", minutes: 5,
      points: [
        "Most serious construction injuries come from falls.",
        "Use guardrails and covers first; harness is the last line.",
        "Inspect harness and lanyard before every use; reject if damaged.",
        "Anchor above head where possible and keep the lanyard short.",
        "Never remove edge protection without permission.",
        "Keep tools secured to prevent falling objects."
      ],
      ask: "Where is your anchor point and how will you be rescued if you fall?"
    },
    {
      id: "tbt-excavation", title: "Excavation Collapse", minutes: 5,
      points: [
        "A cubic metre of soil weighs over a tonne: collapse is often fatal.",
        "Never enter an unsupported or uninspected trench.",
        "Keep spoil, plant and materials away from the edge.",
        "Use ladders for access; do not climb shoring.",
        "Evacuate immediately if you see cracks or soil movement.",
        "Locate underground services before digging."
      ],
      ask: "Who inspected this trench today and what are the signs of failure?"
    },
    {
      id: "tbt-manual", title: "Manual Handling", minutes: 5,
      points: [
        "Think before you lift: weight, route, and where it goes.",
        "Get help or use mechanical aids for heavy or awkward loads.",
        "Keep the load close, back straight, bend knees, avoid twisting.",
        "Wear gloves and check for sharp edges.",
        "Report back, shoulder or joint pain early.",
        "Plan the route: clear obstacles and slippery floors."
      ],
      ask: "What can we use to avoid lifting this by hand?"
    },
    {
      id: "tbt-fire", title: "Fire Extinguisher (PASS)", minutes: 5,
      points: [
        "Raise the alarm first and call 997 for any fire.",
        "Only fight a small fire and only if you have a clear escape route.",
        "P - Pull the pin.",
        "A - Aim at the base of the fire.",
        "S - Squeeze the handle.",
        "S - Sweep side to side. Leave if it grows or smoke builds.",
        "Know the extinguisher type and never use water on electrical or oil fires."
      ],
      ask: "Where is the nearest extinguisher and the assembly point?"
    },
    {
      id: "tbt-electrical", title: "Electrical Safety", minutes: 5,
      points: [
        "Assume every cable is live until proven dead.",
        "Inspect leads and tools before use; tag out damaged items.",
        "Use RCD-protected supplies and keep connections off wet ground.",
        "Only authorised electricians work on electrical systems.",
        "Lock out, tag out and test before work.",
        "Keep clear of overhead lines and report any damage."
      ],
      ask: "Who is authorised to work on electrical systems here?"
    },
    {
      id: "tbt-confined", title: "Confined Space", minutes: 5,
      points: [
        "Confined spaces can kill quickly through lack of oxygen or toxic gas.",
        "No entry without a valid permit and gas test.",
        "An attendant stays outside at all times.",
        "Never enter to rescue: call for the trained rescue team.",
        "Get out immediately if you feel dizzy or the alarm sounds.",
        "Keep ventilation and communication running."
      ],
      ask: "What is the rescue plan for this space?"
    },
    {
      id: "tbt-lifting", title: "Lifting & Rigging", minutes: 5,
      points: [
        "Only trained riggers and signallers direct lifts.",
        "Inspect slings, shackles and hooks before use.",
        "Know the weight and the centre of gravity.",
        "Never stand under a suspended load.",
        "Use tag lines and keep the exclusion zone clear.",
        "Stop the lift if wind, ground or communications are not right."
      ],
      ask: "What is the weight of this load and what is the sling angle?"
    }
  ];

  var incident = {
    immediate: [
      "Make the area safe and stop work if it is still dangerous.",
      "Call 998 for injuries, 997 for fire or rescue, and 999 for police where required.",
      "Give first aid within your competence; do not move seriously injured people unless in danger.",
      "Notify the site manager and the HSE lead immediately.",
      "Preserve the scene: barricade, do not disturb equipment, take photos from several angles.",
      "Secure witness details and statements quickly while memories are fresh.",
      "Isolate and tag equipment involved."
    ],
    reporting: [
      { who: "Dubai Police (999)", when: "Immediately for fatalities, serious injuries, criminal or road incidents.", note: "Work accidents are also reported to police straight away in many cases." },
      { who: "MOHRE (600590000)", when: "Employer must notify MOHRE of a workplace injury or death within the legal window. Sources cite 24 to 48 hours; treat 24 hours as your internal target.", note: "See Ministerial Resolution No. 657 of 2022 and confirm on the MOHRE site." },
      { who: "Dubai Municipality (800900)", when: "Notify per the DM code and your project permit, normally as soon as practicable.", note: "Confirm required timeline with your DM inspector or HSE plan." },
      { who: "Trakhees / PCFC", when: "In PCFC zones follow the authority's accident notification procedure and form, then submit the investigation report.", note: "Use the Trakhees online portal for the current timeline." },
      { who: "Other authority (e.g. DDA)", when: "Some authorities require a site accident report within 1 working day.", note: "Check the circular for your zone." }
    ],
    whys: [
      "Why did the incident happen? (immediate cause)",
      "Why did that condition exist?",
      "Why was it not prevented or detected?",
      "Why did the control or procedure fail?",
      "Why did the management system allow it? (root cause)"
    ]
  };

  var ppe = {
    mandatory: [
      { name: "Safety helmet", std: "EN 397 / ANSI Z89.1", note: "Required in all site areas; replace after impact or per manufacturer's life." },
      { name: "Safety footwear", std: "EN ISO 20345 / ASTM F2413", note: "Toe protection and puncture-resistant midsole." },
      { name: "High-visibility clothing", std: "EN ISO 20471 / ANSI 107", note: "Class 2 or 3 depending on traffic and light." },
      { name: "Safety glasses", std: "EN 166 / ANSI Z87.1", note: "At all times in work areas as site rules require." }
    ],
    task: [
      { name: "Gloves", std: "EN 388 / EN 374 / EN 407", note: "Choose by hazard: cut, chemical, heat." },
      { name: "Hearing protection", std: "EN 352", note: "Above 85 dB(A) or where signed." },
      { name: "Respirator", std: "EN 149 (FFP) / EN 140", note: "Fit-tested; correct filter for the hazard." },
      { name: "Full body harness", std: "EN 361 / ANSI Z359", note: "With energy-absorbing lanyard, EN 355." },
      { name: "Welding face shield", std: "EN 175 / EN 169", note: "Shade suited to the process." },
      { name: "Chemical protection", std: "EN 14605 / EN 943", note: "Suit, gloves and eye protection per SDS." }
    ],
    note: "Use PPE that is certified and, where required, approved or accepted by the relevant UAE authority. PPE is the last line of defence after elimination, substitution and engineering controls.",
    colors: [
      { name: "Red", meaning: "Prohibition, stop, fire-fighting equipment, emergency stop.", hex: "#b3261e", shape: "Circle with slash / solid red" },
      { name: "Yellow / Amber", meaning: "Warning, caution, hazard.", hex: "#d19a00", shape: "Triangle" },
      { name: "Blue", meaning: "Mandatory action, must wear PPE.", hex: "#1f5fa8", shape: "Circle" },
      { name: "Green", meaning: "Safe condition, exits, first aid, assembly point.", hex: "#2e7d32", shape: "Square / rectangle" }
    ]
  };

  var quickRefs = {
    ladder: "Ladders: set at 4:1 (1 horizontal for every 4 vertical). Extend at least 1 m above the landing. Secure top and bottom. Maintain 3 points of contact.",
    crane: "Crane wind limits: always follow the manufacturer's load chart. As a typical site practice, stop lifting of large-surface loads at lower speeds and stop mobile crane work when wind approaches the chart limit (often about 9 m/s / 32 km/h). Tower cranes go out of service at the manufacturer's limit. The appointed person decides."
  };

  return {
    meta: meta,
    emergency: emergency,
    regulatory: regulatory,
    heatFlags: heatFlags,
    heatSymptoms: heatSymptoms,
    checklists: checklists,
    ptw: ptw,
    tbt: tbt,
    incident: incident,
    ppe: ppe,
    quickRefs: quickRefs
  };
})();
