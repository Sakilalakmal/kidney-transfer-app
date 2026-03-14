import sql from "mssql";

import { getDbPool } from "../config/db";

type Role = "donor" | "recipient";

type DonorProfileRecord = {
  donor_profile_id: number;
  user_id: number;
  full_name: string;
  district: string;
  blood_group: "O" | "A" | "B" | "AB";
  health_status: "excellent" | "good" | "fair" | "poor" | "unfit";
  hla_data: "high" | "medium" | "low" | "unknown";
  crossmatch_status: "negative" | "pending" | "positive";
  consent_status: boolean;
  availability_status: string;
  hospital_name: string;
};

type RecipientProfileRecord = {
  recipient_profile_id: number;
  user_id: number;
  full_name: string;
  district: string;
  blood_group: "O" | "A" | "B" | "AB";
  urgency_level: "critical" | "high" | "medium" | "low";
  hla_data: "high" | "medium" | "low" | "unknown";
  crossmatch_status: "negative" | "pending" | "positive";
  waiting_time_months: number;
  medical_readiness_status: "fit" | "pending" | "unfit";
  hospital_name: string;
};

type MatchStatus =
  | "not_eligible"
  | "weak_match"
  | "possible_match"
  | "good_match"
  | "strong_match";

type MatchEvaluation = {
  donorProfileId: number;
  recipientProfileId: number;
  compatibilityScore: number;
  matchStatus: MatchStatus;
  matchReason: string;
};

const bloodCompatibility: Record<DonorProfileRecord["blood_group"], string[]> = {
  O: ["O", "A", "B", "AB"],
  A: ["A", "AB"],
  B: ["B", "AB"],
  AB: ["AB"],
};

const healthScores: Record<DonorProfileRecord["health_status"], number> = {
  excellent: 10,
  good: 8,
  fair: 5,
  poor: 0,
  unfit: 0,
};

const hlaScores: Record<DonorProfileRecord["hla_data"], number> = {
  high: 20,
  medium: 10,
  low: 5,
  unknown: 0,
};

const urgencyScores: Record<RecipientProfileRecord["urgency_level"], number> = {
  critical: 10,
  high: 8,
  medium: 5,
  low: 2,
};

const provinceByDistrict: Record<string, string> = {
  Colombo: "Western",
  Gampaha: "Western",
  Kalutara: "Western",
  Kandy: "Central",
  Matale: "Central",
  "Nuwara Eliya": "Central",
  Galle: "Southern",
  Matara: "Southern",
  Hambantota: "Southern",
  Jaffna: "Northern",
  Kilinochchi: "Northern",
  Mannar: "Northern",
  Mullaitivu: "Northern",
  Vavuniya: "Northern",
  Ampara: "Eastern",
  Batticaloa: "Eastern",
  Trincomalee: "Eastern",
  Kurunegala: "North Western",
  Puttalam: "North Western",
  Anuradhapura: "North Central",
  Polonnaruwa: "North Central",
  Badulla: "Uva",
  Monaragala: "Uva",
  Ratnapura: "Sabaragamuwa",
  Kegalle: "Sabaragamuwa",
};

const isBloodCompatible = (
  donorBloodGroup: DonorProfileRecord["blood_group"],
  recipientBloodGroup: RecipientProfileRecord["blood_group"],
) => bloodCompatibility[donorBloodGroup].includes(recipientBloodGroup);

const getCrossmatchScore = (
  donorStatus: DonorProfileRecord["crossmatch_status"],
  recipientStatus: RecipientProfileRecord["crossmatch_status"],
) => {
  if (donorStatus === "positive" || recipientStatus === "positive") {
    return 0;
  }

  if (donorStatus === "negative" && recipientStatus === "negative") {
    return 20;
  }

  return 5;
};

const getWaitingTimeScore = (months: number) => {
  if (months >= 24) {
    return 5;
  }

  if (months >= 12) {
    return 3;
  }

  if (months >= 6) {
    return 2;
  }

  return 1;
};

const getLocationScore = (donorDistrict: string, recipientDistrict: string) => {
  if (donorDistrict === recipientDistrict) {
    return 5;
  }

  const donorProvince = provinceByDistrict[donorDistrict];
  const recipientProvince = provinceByDistrict[recipientDistrict];

  if (donorProvince && recipientProvince && donorProvince === recipientProvince) {
    return 3;
  }

  return 1;
};

const getMatchStatus = (score: number): MatchStatus => {
  if (score >= 85) {
    return "strong_match";
  }

  if (score >= 70) {
    return "good_match";
  }

  if (score >= 50) {
    return "possible_match";
  }

  return "weak_match";
};

const evaluateMatch = (
  donor: DonorProfileRecord,
  recipient: RecipientProfileRecord,
): MatchEvaluation => {
  const rejectionReasons: string[] = [];

  if (!donor.consent_status) {
    rejectionReasons.push("Donor consent is missing.");
  }

  if (donor.health_status === "unfit") {
    rejectionReasons.push("Donor health status is unfit.");
  }

  if (recipient.medical_readiness_status === "unfit") {
    rejectionReasons.push("Recipient medical readiness is unfit.");
  }

  if (!isBloodCompatible(donor.blood_group, recipient.blood_group)) {
    rejectionReasons.push("Blood groups are incompatible.");
  }

  if (
    donor.crossmatch_status === "positive" ||
    recipient.crossmatch_status === "positive"
  ) {
    rejectionReasons.push("Crossmatch result is positive.");
  }

  if (rejectionReasons.length > 0) {
    return {
      donorProfileId: donor.donor_profile_id,
      recipientProfileId: recipient.recipient_profile_id,
      compatibilityScore: 0,
      matchStatus: "not_eligible",
      matchReason: rejectionReasons.join(" "),
    };
  }

  const bloodScore = 30;
  const hlaScore = Math.min(hlaScores[donor.hla_data], hlaScores[recipient.hla_data]);
  const crossmatchScore = getCrossmatchScore(
    donor.crossmatch_status,
    recipient.crossmatch_status,
  );
  const donorHealthScore = healthScores[donor.health_status];
  const urgencyScore = urgencyScores[recipient.urgency_level];
  const waitingTimeScore = getWaitingTimeScore(recipient.waiting_time_months);
  const locationScore = getLocationScore(donor.district, recipient.district);
  const totalScore =
    bloodScore +
    hlaScore +
    crossmatchScore +
    donorHealthScore +
    urgencyScore +
    waitingTimeScore +
    locationScore;

  const reasons = [
    `Blood compatibility: ${bloodScore}/30.`,
    `HLA quality: ${hlaScore}/20.`,
    `Crossmatch result: ${crossmatchScore}/20.`,
    `Donor health: ${donorHealthScore}/10.`,
    `Recipient urgency: ${urgencyScore}/10.`,
    `Waiting time: ${waitingTimeScore}/5.`,
    `Location readiness: ${locationScore}/5.`,
    "This score is for pre-screening only and requires hospital review.",
  ];

  return {
    donorProfileId: donor.donor_profile_id,
    recipientProfileId: recipient.recipient_profile_id,
    compatibilityScore: totalScore,
    matchStatus: getMatchStatus(totalScore),
    matchReason: reasons.join(" "),
  };
};

const saveMatch = async (match: MatchEvaluation) => {
  const pool = await getDbPool();

  await pool
    .request()
    .input("donorId", sql.Int, match.donorProfileId)
    .input("recipientId", sql.Int, match.recipientProfileId)
    .input("compatibilityScore", sql.Int, match.compatibilityScore)
    .input("matchStatus", sql.NVarChar(30), match.matchStatus)
    .input("matchReason", sql.NVarChar(sql.MAX), match.matchReason)
    .query(`
      MERGE dbo.matches AS target
      USING (
        SELECT
          @donorId AS donor_id,
          @recipientId AS recipient_id
      ) AS source
      ON target.donor_id = source.donor_id
      AND target.recipient_id = source.recipient_id
      WHEN MATCHED THEN
        UPDATE SET
          compatibility_score = @compatibilityScore,
          match_status = @matchStatus,
          match_reason = @matchReason,
          updated_at = SYSUTCDATETIME()
      WHEN NOT MATCHED THEN
        INSERT (
          donor_id,
          recipient_id,
          compatibility_score,
          match_status,
          match_reason
        )
        VALUES (
          @donorId,
          @recipientId,
          @compatibilityScore,
          @matchStatus,
          @matchReason
        );
    `);
};

const getDonorProfiles = async (userId?: number) => {
  const pool = await getDbPool();
  const request = pool.request();

  if (userId) {
    request.input("userId", sql.Int, userId);
  }

  const result = await request.query(`
    SELECT
      dp.id AS donor_profile_id,
      dp.user_id,
      u.full_name,
      u.district,
      dp.blood_group,
      dp.health_status,
      dp.hla_data,
      dp.crossmatch_status,
      dp.consent_status,
      dp.availability_status,
      dp.hospital_name
    FROM dbo.donor_profiles dp
    INNER JOIN dbo.users u ON u.id = dp.user_id
    ${userId ? "WHERE dp.user_id = @userId" : ""}
  `);

  return result.recordset as DonorProfileRecord[];
};

const getRecipientProfiles = async (userId?: number) => {
  const pool = await getDbPool();
  const request = pool.request();

  if (userId) {
    request.input("userId", sql.Int, userId);
  }

  const result = await request.query(`
    SELECT
      rp.id AS recipient_profile_id,
      rp.user_id,
      u.full_name,
      u.district,
      rp.blood_group,
      rp.urgency_level,
      rp.hla_data,
      rp.crossmatch_status,
      rp.waiting_time_months,
      rp.medical_readiness_status,
      rp.hospital_name
    FROM dbo.recipient_profiles rp
    INNER JOIN dbo.users u ON u.id = rp.user_id
    ${userId ? "WHERE rp.user_id = @userId" : ""}
  `);

  return result.recordset as RecipientProfileRecord[];
};

export const generateMatchesForUser = async (userId: number, role: Role) => {
  const donors = role === "donor" ? await getDonorProfiles(userId) : await getDonorProfiles();
  const recipients =
    role === "recipient" ? await getRecipientProfiles(userId) : await getRecipientProfiles();

  if (donors.length === 0 || recipients.length === 0) {
    return [];
  }

  const evaluations: MatchEvaluation[] = [];

  for (const donor of donors) {
    for (const recipient of recipients) {
      const evaluation = evaluateMatch(donor, recipient);
      evaluations.push(evaluation);
      await saveMatch(evaluation);
    }
  }

  return evaluations.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
};

export const listMatchesForUser = async (userId: number, role: Role) => {
  const pool = await getDbPool();
  const request = pool.request().input("userId", sql.Int, userId);

  const result = await request.query(`
    SELECT
      m.id,
      m.compatibility_score,
      m.match_status,
      m.match_reason,
      m.reviewed_by_admin,
      m.created_at,
      m.updated_at,
      donorUser.full_name AS donor_name,
      donorUser.district AS donor_district,
      donorProfile.blood_group AS donor_blood_group,
      recipientUser.full_name AS recipient_name,
      recipientUser.district AS recipient_district,
      recipientProfile.blood_group AS recipient_blood_group
    FROM dbo.matches m
    INNER JOIN dbo.donor_profiles donorProfile ON donorProfile.id = m.donor_id
    INNER JOIN dbo.users donorUser ON donorUser.id = donorProfile.user_id
    INNER JOIN dbo.recipient_profiles recipientProfile ON recipientProfile.id = m.recipient_id
    INNER JOIN dbo.users recipientUser ON recipientUser.id = recipientProfile.user_id
    WHERE ${
      role === "donor"
        ? "donorProfile.user_id = @userId"
        : "recipientProfile.user_id = @userId"
    }
    ORDER BY m.compatibility_score DESC, m.updated_at DESC
  `);

  return result.recordset.map((record) => ({
    id: record.id,
    compatibilityScore: record.compatibility_score,
    matchStatus: record.match_status,
    matchReason: record.match_reason,
    reviewedByAdmin: record.reviewed_by_admin,
    donor: {
      name: record.donor_name,
      district: record.donor_district,
      bloodGroup: record.donor_blood_group,
    },
    recipient: {
      name: record.recipient_name,
      district: record.recipient_district,
      bloodGroup: record.recipient_blood_group,
    },
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  }));
};
