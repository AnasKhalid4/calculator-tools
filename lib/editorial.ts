import { operatorName as operator, contactEmail as email } from "./public-contact";
import { analyticsConfigured } from "./analytics-config";
export const editorialPages: Record<
  string,
  { title: string; description: string; sections: { heading: string; paragraphs: string[] }[] }
> = {
  about: {
    title: "A clearer view of everyday costs.",
    description: "Why RealCostTools exists and how the calculators are developed.",
    sections: [
      {
        heading: "A practical, independent project",
        paragraphs: [
          "RealCostTools brings four connected cost decisions into one place: keeping a car, renting a home, using electricity, and getting to work. The purpose is to make assumptions and tradeoffs visible before you commit money.",
          "The site does not sell financial products or rank providers. There is no hidden recommendation engine, paid placement in calculator results, or registration requirement.",
        ],
      },
      {
        heading: "How the tools are developed",
        paragraphs: [
          "Each calculator has a documented mathematical model, validated inputs, and independent benchmark examples. The same engines produce interactive results and the worked examples on each page. Official agencies and original source documents are preferred for reference data.",
          "A calculation can be mathematically consistent while relying on uncertain assumptions. That is why input quality is explained separately from the formula.",
        ],
      },
      {
        heading: "Who is responsible",
        paragraphs: [
          "This project is operated by " +
            operator +
            ". Questions and correction reports can be sent to " +
            email +
            ". No expert credentials, partnerships, or professional endorsements are claimed.",
        ],
      },
    ],
  },
  "editorial-policy": {
    title: "Editorial policy",
    description: "How we select sources, distinguish assumptions, and review calculations.",
    sections: [
      {
        heading: "Original sources first",
        paragraphs: [
          "We prefer primary government data, original research documents, and official explanations. A competitor calculator can help us understand a user journey, but it is not treated as authoritative evidence for a numeric default.",
          "Numeric reference values carry a source, date or period, retrieval date, unit, and explanation of what the value represents. Undated source pages are identified as undated.",
        ],
      },
      {
        heading: "Examples are not averages",
        paragraphs: [
          "Prefilled calculator amounts are illustrative examples unless a field explicitly names a source. Fees and optional expenses may be zero. We do not present personal estimates as national facts or imply that a benchmark is the right answer for every household.",
        ],
      },
      {
        heading: "Review and corrections",
        paragraphs: [
          "Calculation changes require relevant tests before release. Source snapshots are reviewed when updated; electricity data is flagged after 120 days from release. Review dates reflect an actual review, not the date a page happened to rebuild.",
          "Reported formula problems, stale defaults, confusing wording, and accessibility issues are checked against reproducible examples. Material corrections are described in the correction log.",
        ],
      },
      {
        heading: "Commercial independence",
        paragraphs: [
          "Commercial relationships do not determine calculator formulas, source selection, or conclusions. Any advertisements must be clearly identified and kept separate from navigation, calculator controls, and results. Privacy disclosures must describe any third-party data collection before it begins. Rankings, traffic, and rich search results are not guaranteed.",
        ],
      },
    ],
  },
  "corrections-policy": {
    title: "Help keep the numbers honest.",
    description:
      "Report a formula issue, stale source, incorrect default, or accessibility problem.",
    sections: [
      {
        heading: "What to include in a report",
        paragraphs: [
          "Name the tool, describe the issue, and include the result you expected. An example with fictional values is usually enough to reproduce a calculation problem. For a source issue, include the source URL and the publication period if available.",
          "Use the email link on the Contact page or write to " +
            email +
            ". Do not include account numbers, addresses, or private documents.",
        ],
      },
      {
        heading: "How corrections are handled",
        paragraphs: [
          "The operator should reproduce the issue, verify the formula or source, add a regression check where useful, and release the correction with a plain-language explanation. A reported concern does not automatically establish that a result is wrong.",
        ],
      },
      {
        heading: "Correction log",
        paragraphs: [
          "September 8, 2026 — Car comparisons now withhold a cheaper-option recommendation, monthly advantage and sensitivity results when expected usable life is shorter than the comparison period. The same incomplete status appears in copied summaries and saved comparisons. The resale sensitivity label shows the actual decrease, capped at the entered ending value.",
          "September 5, 2026 — Initial implementation review: financing interest is limited to the comparison horizon; EnergyGuide quantities are multiplied; employer reimbursements cannot produce a negative commute cash cost. These model clarifications are documented in the methodologies.",
        ],
      },
    ],
  },
  privacy: {
    title: "Your numbers stay with you.",
    description:
      "How calculator inputs, local scenarios, preferences, and reference requests are handled.",
    sections: [
      {
        heading: "Local calculations",
        paragraphs: [
          "Calculator values are processed in your browser. The site does not submit income, rent, debts, vehicle values, exact trip details, or appliance inputs to a server. There are no user accounts or server-side saved calculations.",
          "Loading the site and reference files still makes ordinary network requests. A hosting provider may process request information such as IP address, browser information, and requested URL. That is different from sending calculator values.",
        ],
      },
      {
        heading: "Saved scenarios and preferences",
        paragraphs: [
          "Saving a scenario stores its name, inputs, source-quality selections, and time on this browser through localStorage. Anyone with access to this browser profile may be able to view it. Local data is not synchronized between devices.",
          "Recent calculations record only which tools you used, without automatically saving their financial values. Remembering gas price, work weeks, electricity rate, or utilities is optional. You can clear all calculator data below.",
        ],
      },
      {
        heading: "Copying, printing, and reports",
        paragraphs: [
          "Copied summaries and printed results include the values you choose to use. Sharing those outputs makes that information available to their recipients. The site does not encode financial values in share URLs.",
          "Contact links open your email app. Messages you choose to send are handled by your email provider and the operator’s Gmail inbox. Your email address, message and any attachments are then available to the operator for handling the report. Do not send sensitive calculator inputs or private documents. Calculator summaries can be copied to your clipboard; your browser may request clipboard permission.",
        ],
      },
      {
        heading: "Analytics, advertising, and cookies",
        paragraphs: [
          "Open Cookie settings in the footer to review your choices at any time. Browser storage remembers your choice and keeps saved scenarios, recent tools, and preferences on this device until you clear them. These local storage entries are not cookies and are not sent with web requests. Clearing calculator data below does not reset your cookie choice; clearing this site's browser data resets both.",
          analyticsConfigured
            ? "Google Analytics 4 is optional. It loads only after you select Allow analytics. It counts page visits, calculator starts and submitted calculations, related-tool clicks, saves, comparisons, copies and print actions. Event labels include the tool name, but not financial inputs, scenario names or contact messages. We send only known public page paths and the referrer's origin, omitting URL queries and fragments. Google also processes ordinary request information, device/browser information and analytics cookie identifiers. Advertising personalization and Google signals are disabled."
            : "Calculator inputs and saved scenario names stay in your browser and are not shared with analytics providers. Reference rates are served from a bundled site file, without an EIA request from your browser. Ordinary hosting requests are described above; saved scenarios and preferences use this browser's local storage.",
          analyticsConfigured
            ? "Choose Decline analytics to use every calculator without analytics cookies. Change your choice with Cookie settings in the footer. Your choice is stored in this browser when local storage is available; privacy signals (Do Not Track or Global Privacy Control) keep analytics off. If allowed, analytics cookies use a 90-day expiration that can renew with activity. Withdrawing permission stops this integration and removes its accessible first-party analytics cookies; it does not erase previously collected data. Clearing calculator data below clears scenarios and preferences, while Cookie settings controls analytics separately."
            : "Optional analytics requires your permission before it can load. Any analytics or advertising service that collects data must be described here, including the provider, information collected, cookies used, and available privacy choices. Calculator use does not require analytics consent or application authentication cookies.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of use",
    description: "The scope and limits of these free planning tools.",
    sections: [
      {
        heading: "A planning aid",
        paragraphs: [
          "These tools provide general estimates based on the information supplied. They do not establish a professional relationship, guarantee an outcome, or substitute for advice tailored to your circumstances. You are responsible for checking inputs and deciding whether the model fits your situation.",
        ],
      },
      {
        heading: "Availability and changes",
        paragraphs: [
          "The calculators are offered without a charge or account requirement. Features, formulas, and reference data may change when corrections or improvements are made. Browser storage is not a backup service and can be cleared by you, browser settings, or device changes.",
        ],
      },
      {
        heading: "Responsible use",
        paragraphs: [
          "Use the site lawfully. Do not attempt to interfere with its availability, misrepresent its estimates as guaranteed outcomes, or submit another person’s sensitive information in feedback. External source websites have their own terms and policies.",
        ],
      },
      {
        heading: "Operator details",
        paragraphs: [
          "RealCostTools is the website brand. Public operator details and any jurisdiction-specific terms have not been provided. No operator identity, governing jurisdiction, or professional credentials are implied.",
        ],
      },
    ],
  },
  disclaimer: {
    title: "What an estimate can tell you.",
    description: "Financial, housing, vehicle, and electricity limitations for the calculators.",
    sections: [
      {
        heading: "Financial comparison, not personal advice",
        paragraphs: [
          "Results are estimates from selected formulas and user inputs. They are not financial, tax, legal, real-estate, mechanical, or utility advice. A smaller modeled cost does not establish that an option is suitable or safe for you.",
        ],
      },
      {
        heading: "Limits by tool",
        paragraphs: [
          "Car comparisons do not diagnose a vehicle or account for every reliability risk. Rent benchmarks are not landlord approvals or statements about legally permitted fees. Electricity estimates do not replace your utility tariff or measured consumption. Commute estimates exclude costs not explicitly modeled.",
        ],
      },
      {
        heading: "Confidence has a limited meaning",
        paragraphs: [
          "The confidence indicator summarizes how you classify your inputs. It is an editorial information-quality rubric, not a statistical confidence interval or a probability that a prediction will be correct. Default inputs can yield exact arithmetic and an unreliable personal estimate.",
        ],
      },
    ],
  },
  accessibility: {
    title: "Tools you can use your way.",
    description: "Accessibility approach, keyboard controls, and issue reporting.",
    sections: [
      {
        heading: "Designing for access",
        paragraphs: [
          "The interface uses semantic headings and landmarks, visible labels, keyboard-operable controls, focus indicators, and text explanations alongside numerical results. Layouts adapt to narrow screens, and motion is reduced when that preference is set in your browser or operating system.",
          "WCAG 2.2 AA is the design target. Automated checks and manual browser reviews help identify problems; they do not establish that every assistive-technology combination has been tested.",
        ],
      },
      {
        heading: "Keyboard and results",
        paragraphs: [
          "Use Tab and Shift+Tab to move through controls. Enter or Space opens an expandable section. Select controls support arrow keys and Enter. Calculations update when you submit, so focus is not taken away while typing. On narrow screens, submission moves focus to the result.",
          "A skip link before the header moves to the main content. Result tables include textual headers. Saved scenarios can be loaded or compared without a mouse.",
        ],
      },
      {
        heading: "Report a barrier",
        paragraphs: [
          "Use the Contact page or email " +
            email +
            " to describe what is difficult to use. Include the page, browser, assistive technology if relevant, and the task you could not complete. Avoid including sensitive calculator inputs.",
        ],
      },
    ],
  },
  contact: {
    title: "A question, a correction, a better tool.",
    description:
      "Contact " +
      operator +
      ", the operator of RealCostTools, with questions, feedback, accessibility issues or calculation corrections.",
    sections: [
      {
        heading: "Help us reproduce the issue",
        paragraphs: [
          "A useful report says what you tried, what happened, and what you expected. If a number seems wrong, include a simple fictional example and the formula you checked.",
          "Email " +
            email +
            " using the link below. For a correction, include the calculator page and a small fictional example. Send only the details needed to understand the issue.",
        ],
      },
    ],
  },
};
