const { pool } = require("../config/db");

async function getFirmById(firmId) {
  try {
    // Fetch firm information
    const firmQuery = `
            SELECT
                firm_id,
                business_name,
                business_type,
                business_sub_type,
                description,
                services,
                phone,
                email,
                website
            FROM firms
            WHERE firm_id = $1
        `;

    const firmResult = await pool.query(firmQuery, [firmId]);

    if (firmResult.rows.length === 0) {
      throw new Error(`Firm not found with ID: ${firmId}`);
    }

    const firm = firmResult.rows[0];

    // Fetch approved firm statistics
    const statisticsQuery = `
            SELECT
                statistic_name,
                statistic_value
            FROM firm_statistics
            WHERE firm_id = $1
            AND approved_for_video = TRUE
        `;

    const statisticsResult = await pool.query(statisticsQuery, [firmId]);

    return {
      firmId: firm.firm_id,
      firmName: firm.business_name,
      businessType: firm.business_type,
      businessSubType: firm.business_sub_type,
      description: firm.description,
      services: firm.services,
      phone: firm.phone,
      email: firm.email,
      website: firm.website,
      statistics: statisticsResult.rows,
    };
  } catch (error) {
    console.error("Firm data retrieval failed:", error.message);
    throw error;
  }
}

module.exports = { getFirmById };
