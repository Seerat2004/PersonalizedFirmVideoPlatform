const { pool } = require("../config/db");

async function getFirmById(id) {
  try {
    // 1. Fetch firm details
    const firmQuery = `
            SELECT
                firm_id,
                business_name,
                business_type,
                business_sub_type,
                phone,
                email,
                website,
                address,
                latitude,
                longitude,
                description,
                services,
                data_version
            FROM firms
            WHERE firm_id = $1
            LIMIT 1
        `;

    const firmResult = await pool.query(firmQuery, [id]);

    if (firmResult.rows.length === 0) {
      return null;
    }

    const firm = firmResult.rows[0];

    // 2. Fetch only approved statistics
    const statisticsQuery = `
            SELECT
                statistic_name,
                statistic_value
            FROM firm_statistics
            WHERE firm_id = $1
              AND approved_for_video = TRUE
            ORDER BY statistic_id
        `;

    const statisticsResult = await pool.query(statisticsQuery, [id]);

    // 3. Attach statistics to firm details
    firm.statistics = statisticsResult.rows;

    return firm;
  } catch (error) {
    console.error("Error fetching firm:", error.message);
    throw error;
  }
}

module.exports = { getFirmById };
