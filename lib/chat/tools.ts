/**
 * The one tool the model can call: save a lead so Bilal can follow up.
 * conversation_id is added server-side, never by the model.
 */
export const SAVE_LEAD_TOOL = [
  {
    type: "function" as const,
    function: {
      name: "save_lead",
      description:
        "Save a visitor's details so Bilal can follow up. Call this only after the visitor gave a contact detail AND said yes to being contacted.",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string", description: "The visitor's name" },
          contact: {
            type: "string",
            description: "Email address or WhatsApp / phone number",
          },
          project_summary: {
            type: "string",
            description: "What the visitor wants to build, in their own words",
          },
          budget: { type: "string", description: "Budget the visitor mentioned, if any" },
          timeline: { type: "string", description: "Timeline the visitor mentioned, if any" },
        },
        required: ["contact"],
      },
    },
  },
];

export type LeadArgs = {
  name?: string;
  contact?: string;
  project_summary?: string;
  budget?: string;
  timeline?: string;
};
