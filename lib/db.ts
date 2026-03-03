import { sql } from '@vercel/postgres';
import type {
  BoatType,
  Question,
  WaiverSession,
  WaiverSignature,
  Config,
  WaiverSessionWithDetails,
  QuizQuestion,
  DamageItem,
  InsuranceOption
} from '@/types';

// Database query functions

// Boat Types
export async function getBoatTypes(activeOnly = true) {
  const query = activeOnly
    ? sql`SELECT * FROM boat_types WHERE active = true ORDER BY name`
    : sql`SELECT * FROM boat_types ORDER BY name`;

  const { rows } = await query;
  return rows as BoatType[];
}

export async function getBoatTypeById(id: number) {
  const { rows } = await sql`SELECT * FROM boat_types WHERE id = ${id}`;
  return rows[0] as BoatType | undefined;
}

export async function createBoatType(name: string, capacity: number, waiverTemplate: string) {
  const { rows } = await sql`
    INSERT INTO boat_types (name, capacity, waiver_template)
    VALUES (${name}, ${capacity}, ${waiverTemplate})
    RETURNING *
  `;
  return rows[0] as BoatType;
}

export async function updateBoatType(id: number, name: string, capacity: number, waiverTemplate: string, active: boolean) {
  const { rows } = await sql`
    UPDATE boat_types
    SET name = ${name}, capacity = ${capacity}, waiver_template = ${waiverTemplate}, active = ${active}
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] as BoatType | undefined;
}

// Questions
export async function getQuestions(activeOnly = true) {
  const query = activeOnly
    ? sql`SELECT * FROM questions WHERE active = true ORDER BY id`
    : sql`SELECT * FROM questions ORDER BY id`;

  const { rows } = await query;

  // Fetch boat type associations for each question
  const questionsWithBoatTypes = await Promise.all(
    rows.map(async (question) => {
      const { rows: boatTypeRows } = await sql`
        SELECT boat_type_id FROM question_boat_types WHERE question_id = ${question.id}
      `;
      return {
        ...question,
        boat_type_ids: boatTypeRows.map((row: any) => row.boat_type_id),
      };
    })
  );

  return questionsWithBoatTypes as Question[];
}

export async function getRandomQuestions(count: number, boatTypeId?: number) {
  let query;

  if (boatTypeId) {
    // Filter questions by boat type
    query = sql`
      SELECT q.* FROM questions q
      INNER JOIN question_boat_types qbt ON q.id = qbt.question_id
      WHERE q.active = true AND qbt.boat_type_id = ${boatTypeId}
      ORDER BY RANDOM()
      LIMIT ${count}
    `;
  } else {
    // No boat type filter, get all active questions
    query = sql`
      SELECT * FROM questions
      WHERE active = true
      ORDER BY RANDOM()
      LIMIT ${count}
    `;
  }

  const { rows } = await query;
  return rows as Question[];
}

export async function getQuestionById(id: number) {
  const { rows } = await sql`SELECT * FROM questions WHERE id = ${id}`;
  return rows[0] as Question | undefined;
}

export async function createQuestion(
  questionText: string,
  optionA: string,
  optionB: string,
  optionC: string,
  optionD: string,
  correctAnswer: 'A' | 'B' | 'C' | 'D',
  boatTypeIds?: number[]
) {
  const { rows } = await sql`
    INSERT INTO questions (question_text, option_a, option_b, option_c, option_d, correct_answer)
    VALUES (${questionText}, ${optionA}, ${optionB}, ${optionC}, ${optionD}, ${correctAnswer})
    RETURNING *
  `;

  const question = rows[0] as Question;

  // Associate with boat types if provided
  if (boatTypeIds && boatTypeIds.length > 0) {
    for (const boatTypeId of boatTypeIds) {
      await sql`
        INSERT INTO question_boat_types (question_id, boat_type_id)
        VALUES (${question.id}, ${boatTypeId})
        ON CONFLICT DO NOTHING
      `;
    }
  }

  return question;
}

export async function updateQuestion(
  id: number,
  questionText: string,
  optionA: string,
  optionB: string,
  optionC: string,
  optionD: string,
  correctAnswer: 'A' | 'B' | 'C' | 'D',
  active: boolean,
  boatTypeIds?: number[]
) {
  const { rows } = await sql`
    UPDATE questions
    SET question_text = ${questionText},
        option_a = ${optionA},
        option_b = ${optionB},
        option_c = ${optionC},
        option_d = ${optionD},
        correct_answer = ${correctAnswer},
        active = ${active}
    WHERE id = ${id}
    RETURNING *
  `;

  // Update boat type associations
  if (boatTypeIds !== undefined) {
    // Remove all existing associations
    await sql`DELETE FROM question_boat_types WHERE question_id = ${id}`;

    // Add new associations
    if (boatTypeIds.length > 0) {
      for (const boatTypeId of boatTypeIds) {
        await sql`
          INSERT INTO question_boat_types (question_id, boat_type_id)
          VALUES (${id}, ${boatTypeId})
          ON CONFLICT DO NOTHING
        `;
      }
    }
  }

  return rows[0] as Question | undefined;
}

export async function deleteQuestion(id: number) {
  await sql`UPDATE questions SET active = false WHERE id = ${id}`;
}

// Waiver Sessions
export async function createSession(
  captainFirstName: string,
  captainLastName: string,
  guestCount: number,
  boatTypeId: number,
  advanceToken?: string
) {
  const expiresAt = advanceToken ? new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString() : null; // 72 hours

  const { rows } = await sql`
    INSERT INTO waiver_sessions (
      captain_first_name,
      captain_last_name,
      guest_count,
      boat_type_id,
      advance_token,
      expires_at
    )
    VALUES (${captainFirstName}, ${captainLastName}, ${guestCount}, ${boatTypeId}, ${advanceToken || null}, ${expiresAt})
    RETURNING *
  `;
  return rows[0] as WaiverSession;
}

export async function getSessionById(id: string) {
  const { rows } = await sql`SELECT * FROM waiver_sessions WHERE id = ${id}`;
  return rows[0] as WaiverSession | undefined;
}

export async function getSessionByToken(token: string) {
  const { rows } = await sql`
    SELECT * FROM waiver_sessions
    WHERE advance_token = ${token}
    AND (expires_at IS NULL OR expires_at > NOW())
  `;
  return rows[0] as WaiverSession | undefined;
}

export async function updateSessionVideoComplete(id: string) {
  const { rows } = await sql`
    UPDATE waiver_sessions
    SET video_completed = true,
        video_completed_at = NOW(),
        status = 'video_complete'
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] as WaiverSession | undefined;
}

export async function updateSessionQuizResult(id: string, score: number, passed: boolean) {
  const newStatus = passed ? 'quiz_passed' : 'video_complete';

  const { rows } = await sql`
    UPDATE waiver_sessions
    SET quiz_score = ${score},
        quiz_attempts = quiz_attempts + 1,
        quiz_passed = ${passed},
        quiz_completed_at = CASE WHEN ${passed} THEN NOW() ELSE quiz_completed_at END,
        status = ${newStatus}
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] as WaiverSession | undefined;
}

export async function updateSessionInsuranceComplete(
  id: string,
  accepted: boolean,
  insuranceCost: number,
  deductible: number
) {
  const { rows } = await sql`
    UPDATE waiver_sessions
    SET insurance_completed = true,
        insurance_completed_at = NOW(),
        insurance_accepted = ${accepted},
        insurance_cost = ${insuranceCost},
        insurance_deductible = ${deductible},
        status = 'insurance_complete'
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] as WaiverSession | undefined;
}

export async function updateSessionComplete(id: string) {
  const { rows } = await sql`
    UPDATE waiver_sessions
    SET status = 'waivers_complete'
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] as WaiverSession | undefined;
}

// Waiver Signatures
export async function createSignature(
  sessionId: string,
  guestNumber: number,
  fullName: string,
  signatureData: string,
  ipAddress?: string
) {
  const { rows } = await sql`
    INSERT INTO waiver_signatures (session_id, guest_number, full_name, signature_data, ip_address)
    VALUES (${sessionId}, ${guestNumber}, ${fullName}, ${signatureData}, ${ipAddress || null})
    RETURNING *
  `;
  return rows[0] as WaiverSignature;
}

export async function getSignaturesBySessionId(sessionId: string) {
  const { rows } = await sql`
    SELECT * FROM waiver_signatures
    WHERE session_id = ${sessionId}
    ORDER BY guest_number
  `;
  return rows as WaiverSignature[];
}

export async function getSignatureCount(sessionId: string) {
  const { rows } = await sql`
    SELECT COUNT(*) as count
    FROM waiver_signatures
    WHERE session_id = ${sessionId}
  `;
  return parseInt(rows[0].count);
}

// Config
export async function getConfig(key: string) {
  const { rows } = await sql`SELECT * FROM config WHERE key = ${key}`;
  return rows[0] as Config | undefined;
}

export async function getAllConfig() {
  const { rows } = await sql`SELECT * FROM config ORDER BY key`;
  return rows as Config[];
}

export async function updateConfig(key: string, value: string) {
  const { rows } = await sql`
    UPDATE config
    SET value = ${value}, updated_at = NOW()
    WHERE key = ${key}
    RETURNING *
  `;
  return rows[0] as Config | undefined;
}

// Admin queries
export async function searchWaivers(
  startDate?: string,
  endDate?: string,
  captainName?: string,
  boatTypeId?: number,
  limit = 20,
  offset = 0
) {
  let query = `
    SELECT
      ws.*,
      bt.name as boat_type_name,
      COUNT(wsi.id) as signatures_count
    FROM waiver_sessions ws
    LEFT JOIN boat_types bt ON ws.boat_type_id = bt.id
    LEFT JOIN waiver_signatures wsi ON ws.id = wsi.session_id
    WHERE 1=1
  `;

  const params: any[] = [];
  let paramIndex = 1;

  if (startDate) {
    query += ` AND ws.created_at >= $${paramIndex}`;
    params.push(startDate);
    paramIndex++;
  }

  if (endDate) {
    query += ` AND ws.created_at <= $${paramIndex}`;
    params.push(endDate);
    paramIndex++;
  }

  if (captainName) {
    query += ` AND (ws.captain_first_name ILIKE $${paramIndex} OR ws.captain_last_name ILIKE $${paramIndex})`;
    params.push(`%${captainName}%`);
    paramIndex++;
  }

  if (boatTypeId) {
    query += ` AND ws.boat_type_id = $${paramIndex}`;
    params.push(boatTypeId);
    paramIndex++;
  }

  query += `
    GROUP BY ws.id, bt.name
    ORDER BY ws.created_at DESC
    LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
  `;
  params.push(limit, offset);

  const { rows } = await sql.query(query, params);
  return rows as WaiverSessionWithDetails[];
}

export async function getWaiverStats() {
  const { rows: todayRows } = await sql`
    SELECT COUNT(*) as count
    FROM waiver_sessions
    WHERE created_at >= CURRENT_DATE
  `;

  const { rows: weekRows } = await sql`
    SELECT COUNT(*) as count
    FROM waiver_sessions
    WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
  `;

  const { rows: monthRows } = await sql`
    SELECT COUNT(*) as count
    FROM waiver_sessions
    WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
  `;

  const { rows: totalRows } = await sql`
    SELECT COUNT(*) as count
    FROM waiver_sessions
  `;

  return {
    today_count: parseInt(todayRows[0].count),
    week_count: parseInt(weekRows[0].count),
    month_count: parseInt(monthRows[0].count),
    total_count: parseInt(totalRows[0].count),
  };
}

export async function getRecentWaivers(limit = 20) {
  const { rows } = await sql`
    SELECT
      ws.*,
      bt.name as boat_type_name,
      COUNT(wsi.id) as signatures_count
    FROM waiver_sessions ws
    LEFT JOIN boat_types bt ON ws.boat_type_id = bt.id
    LEFT JOIN waiver_signatures wsi ON ws.id = wsi.session_id
    GROUP BY ws.id, bt.name
    ORDER BY ws.created_at DESC
    LIMIT ${limit}
  `;
  return rows as WaiverSessionWithDetails[];
}

// Damage Items
export async function getDamageItems(boatTypeId: number, activeOnly = true) {
  const query = activeOnly
    ? sql`SELECT * FROM damage_items WHERE boat_type_id = ${boatTypeId} AND active = true ORDER BY display_order, id`
    : sql`SELECT * FROM damage_items WHERE boat_type_id = ${boatTypeId} ORDER BY display_order, id`;

  const { rows } = await query;
  return rows as DamageItem[];
}

export async function getAllDamageItems(activeOnly = true) {
  const query = activeOnly
    ? sql`SELECT * FROM damage_items WHERE active = true ORDER BY boat_type_id, display_order, id`
    : sql`SELECT * FROM damage_items ORDER BY boat_type_id, display_order, id`;

  const { rows } = await query;
  return rows as DamageItem[];
}

export async function getDamageItemById(id: number) {
  const { rows } = await sql`SELECT * FROM damage_items WHERE id = ${id}`;
  return rows[0] as DamageItem | undefined;
}

export async function createDamageItem(
  boatTypeId: number,
  itemName: string,
  price: number,
  displayOrder: number
) {
  const { rows } = await sql`
    INSERT INTO damage_items (boat_type_id, item_name, price, display_order)
    VALUES (${boatTypeId}, ${itemName}, ${price}, ${displayOrder})
    RETURNING *
  `;
  return rows[0] as DamageItem;
}

export async function updateDamageItem(
  id: number,
  itemName: string,
  price: number,
  displayOrder: number,
  active: boolean
) {
  const { rows } = await sql`
    UPDATE damage_items
    SET item_name = ${itemName},
        price = ${price},
        display_order = ${displayOrder},
        active = ${active}
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] as DamageItem | undefined;
}

export async function deleteDamageItem(id: number) {
  await sql`UPDATE damage_items SET active = false WHERE id = ${id}`;
}

// Insurance Options
export async function getInsuranceOptionByBoatType(boatTypeId: number) {
  const { rows } = await sql`
    SELECT * FROM insurance_options WHERE boat_type_id = ${boatTypeId}
  `;
  return rows[0] as InsuranceOption | undefined;
}

export async function getAllInsuranceOptions() {
  const { rows } = await sql`SELECT * FROM insurance_options ORDER BY boat_type_id`;
  return rows as InsuranceOption[];
}

export async function createInsuranceOption(
  boatTypeId: number,
  insuranceCost: number,
  deductible: number,
  description?: string
) {
  const { rows } = await sql`
    INSERT INTO insurance_options (boat_type_id, insurance_cost, deductible, description)
    VALUES (${boatTypeId}, ${insuranceCost}, ${deductible}, ${description || null})
    ON CONFLICT (boat_type_id) DO UPDATE
    SET insurance_cost = ${insuranceCost},
        deductible = ${deductible},
        description = ${description || null},
        updated_at = NOW()
    RETURNING *
  `;
  return rows[0] as InsuranceOption;
}

export async function updateInsuranceOption(
  boatTypeId: number,
  insuranceCost: number,
  deductible: number,
  description?: string
) {
  const { rows } = await sql`
    UPDATE insurance_options
    SET insurance_cost = ${insuranceCost},
        deductible = ${deductible},
        description = ${description || null},
        updated_at = NOW()
    WHERE boat_type_id = ${boatTypeId}
    RETURNING *
  `;
  return rows[0] as InsuranceOption | undefined;
}
