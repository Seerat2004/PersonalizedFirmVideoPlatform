function buildFirmPrompt(firm) {
  const services = Array.isArray(firm.services)
    ? firm.services.join(", ")
    : "Not provided";

  const statistics =
    Array.isArray(firm.statistics) && firm.statistics.length > 0
      ? firm.statistics
          .map((stat) => `${stat.statistic_name}: ${stat.statistic_value}`)
          .join("\n")
      : "No approved statistics available";

  return `
You are a professional financial services marketing scriptwriter.

Create a short, professional promotional voiceover for this firm.

FIRM DETAILS:
Business Name: ${firm.business_name}
Business Type: ${firm.business_type}
Business Subtype: ${firm.business_sub_type || "Not provided"}
Description: ${firm.description || "Not provided"}
Services: ${services}

APPROVED STATISTICS:
${statistics}

STRICT CONTENT REQUIREMENTS:

1. Target length: 38-40 words.
2. Absolute maximum: 42 words.
3. Use clear, natural, professional spoken English.
4. Start with the firm's name or a natural introduction.
5. Briefly introduce the firm's business area.
6. Highlight relevant services using the supplied information.
7. Include an approved statistic only when it fits naturally.
8. End with a concise, professional call to action.
9. Keep the voiceover engaging but not exaggerated.

FINANCIAL CONTENT AND ACCURACY:
- Do not invent services, credentials, awards, experience or achievements.
- Do not promise profits, returns or guaranteed outcomes.
- Do not make unsupported investment performance claims.
- Do not provide personalized financial advice.
- Use only the information provided above.
- Do not invent a relationship or endorsement by Charles Schwab.

OUTPUT RULES:
- Return only the final voiceover script.
- Do not include a heading, title, quotation marks or word count.
- Keep the script between 38 and 42 words whenever the available information permits.
`;
}

module.exports = { buildFirmPrompt };
