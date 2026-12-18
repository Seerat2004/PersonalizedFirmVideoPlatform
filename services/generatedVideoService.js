const path = require("path");
const { pool } = require("../config/db");

async function saveGeneratedVideo({ firmId, videoUrl, videoPath }) {
  const projectDirectory = path.resolve(__dirname, "..");

  // Store a relative path instead of an absolute Windows path.
  const storageKey = path
    .relative(projectDirectory, videoPath)
    .split(path.sep)
    .join("/");

  const query = `
    INSERT INTO generated_videos (
      firm_id,
      data_version,
      video_version,
      video_url,
      storage_key,
      status,
      error_message
    )
    SELECT
      f.firm_id,
      f.data_version,
      1,
      $2,
      $3,
      'ready',
      NULL
    FROM firms f
    WHERE f.firm_id = $1

    ON CONFLICT (firm_id, data_version)
    DO UPDATE SET
      video_version = generated_videos.video_version + 1,
      video_url = EXCLUDED.video_url,
      storage_key = EXCLUDED.storage_key,
      status = 'ready',
      error_message = NULL,
      updated_at = CURRENT_TIMESTAMP

    RETURNING *;
  `;

  const result = await pool.query(query, [firmId, videoUrl, storageKey]);

  if (result.rowCount === 0) {
    throw new Error(
      `Unable to save generated video. Firm ${firmId} was not found.`,
    );
  }

  console.log("Generated video details saved to PostgreSQL.");

  return result.rows[0];
}

module.exports = {
  saveGeneratedVideo,
};
